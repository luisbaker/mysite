package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"embed"
	"encoding/hex"
	"encoding/json"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path"
	"strings"
	"time"
)

// The whole public/ folder is compiled into the binary.
//
//go:embed public
var publicFS embed.FS

const accessCookie = "site_access"

var (
	// Access code: the site stays closed until SITE_CODE is set in the environment.
	siteCode    = os.Getenv("SITE_CODE")
	accessToken = makeToken(siteCode)
)

func makeToken(code string) string {
	if code == "" {
		return ""
	}
	m := hmac.New(sha256.New, []byte(code))
	m.Write([]byte("portfolio-access"))
	return hex.EncodeToString(m.Sum(nil))
}

func safeEqual(a, b string) bool {
	ha := sha256.Sum256([]byte(a))
	hb := sha256.Sum256([]byte(b))
	return subtle.ConstantTimeCompare(ha[:], hb[:]) == 1
}

func hasAccess(r *http.Request) bool {
	if accessToken == "" {
		return false
	}
	c, err := r.Cookie(accessCookie)
	if err != nil {
		return false
	}
	return safeEqual(c.Value, accessToken)
}

// isHTTPS: Koyeb terminates TLS in front of the app and sets X-Forwarded-Proto.
func isHTTPS(r *http.Request) bool {
	return r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
}

// forceHTTPS redirects plain HTTP requests coming through the proxy to HTTPS
// and tells browsers to stay on HTTPS (HSTS).
func forceHTTPS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "http") && r.URL.Path != "/health" {
			http.Redirect(w, r, "https://"+r.Host+r.URL.RequestURI(), http.StatusMovedPermanently)
			return
		}
		if isHTTPS(r) {
			w.Header().Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		}
		next.ServeHTTP(w, r)
	})
}

func sendLockPage(w http.ResponseWriter, wrongCode bool) {
	errorBlock := ""
	if wrongCode {
		errorBlock = `<div class="error">Code incorrect.</div>`
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("X-Robots-Tag", "noindex")
	h.Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusUnauthorized)
	w.Write([]byte(strings.Replace(lockPageHTML, "{{ERROR}}", errorBlock, 1)))
}

func unlockHandler(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 4096)
	code := ""
	if err := r.ParseForm(); err == nil {
		code = r.PostForm.Get("code")
	}
	if accessToken != "" && safeEqual(code, siteCode) {
		http.SetCookie(w, &http.Cookie{
			Name:     accessCookie,
			Value:    accessToken,
			Path:     "/",
			HttpOnly: true,
			Secure:   isHTTPS(r),
			SameSite: http.SameSiteLaxMode,
			MaxAge:   30 * 24 * 60 * 60,
		})
		http.Redirect(w, r, "/", http.StatusSeeOther)
		return
	}
	// Slow down code guessing
	time.Sleep(time.Second)
	sendLockPage(w, true)
}

// staticHandler serves public/ without directory listings.
func staticHandler() http.Handler {
	sub, err := fs.Sub(publicFS, "public")
	if err != nil {
		log.Fatal(err)
	}
	files := http.FileServer(http.FS(sub))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		dir := strings.Trim(r.URL.Path, "/")
		if dir == "" {
			dir = "."
		}
		if info, err := fs.Stat(sub, dir); err == nil && info.IsDir() {
			if _, err := fs.Stat(sub, path.Join(dir, "index.html")); err != nil {
				http.NotFound(w, r)
				return
			}
		}
		files.ServeHTTP(w, r)
	})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	static := staticHandler()
	mux := http.NewServeMux()

	// Health check for Koyeb
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "OK", "message": "Site is running!"})
	})

	mux.HandleFunc("POST /unlock", unlockHandler)

	// Everything else requires the access cookie
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if !hasAccess(r) {
			sendLockPage(w, false)
			return
		}
		static.ServeHTTP(w, r)
	})

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           forceHTTPS(mux),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	log.Printf("Server running on port %s", port)
	if siteCode == "" {
		log.Print("SITE_CODE is not set: the site stays closed")
	}
	log.Fatal(srv.ListenAndServe())
}

const lockPageHTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>Luis Ferreira - Accès restreint</title>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', sans-serif;
            background: #0a0a0a;
            color: #e2e8f0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        .lock {
            width: 100%;
            max-width: 400px;
            background: #1a1a1a;
            border: 1px solid #333;
            border-radius: 16px;
            padding: 2.5rem 2rem;
            text-align: center;
        }
        .logo {
            font-family: 'JetBrains Mono', monospace;
            font-size: 2rem;
            color: #00d4aa;
            margin-bottom: 1rem;
        }
        h1 { font-size: 1.25rem; margin-bottom: 0.5rem; }
        p { color: #94a3b8; font-size: 0.95rem; margin-bottom: 1.5rem; line-height: 1.6; }
        input {
            width: 100%;
            padding: 0.85rem 1rem;
            border-radius: 8px;
            border: 1px solid #333;
            background: #0a0a0a;
            color: #e2e8f0;
            font-size: 1rem;
            margin-bottom: 1rem;
        }
        input:focus { outline: none; border-color: #00d4aa; }
        button {
            width: 100%;
            padding: 0.85rem 1rem;
            border: none;
            border-radius: 8px;
            background: #00d4aa;
            color: #000;
            font-weight: 600;
            font-size: 1rem;
            cursor: pointer;
        }
        button:hover { background: #00b894; }
        .error { color: #ff6b6b; font-size: 0.9rem; margin: -0.25rem 0 1rem; }
    </style>
</head>
<body>
    <form class="lock" method="POST" action="/unlock">
        <div class="logo">LF</div>
        <h1>Portfolio de Luis Ferreira</h1>
        <p>Ce portfolio est temporairement en accès restreint. Saisissez le code d'accès pour continuer.</p>
        <input type="password" name="code" placeholder="Code d'accès" autocomplete="current-password" required autofocus>
        {{ERROR}}
        <button type="submit">Entrer</button>
    </form>
</body>
</html>`
