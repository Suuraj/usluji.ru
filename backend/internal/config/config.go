package config

import (
	"errors"
	"os"
	"strings"
)

type Config struct {
	ClientID    string
	DatabaseURL string
	JWTSecret   []byte
	CORSOrigins []string
	Port        string
}

func Load() (*Config, error) {
	clientID := strings.TrimSpace(os.Getenv("CLIENT_ID"))
	if clientID == "" {
		return nil, errors.New("CLIENT_ID environment variable is not set")
	}

	corsOrigins := []string{"https://usluji.ru"}
	if raw := os.Getenv("CORS_ORIGINS"); raw != "" {
		parts := strings.Split(raw, ",")
		corsOrigins = make([]string, 0, len(parts))
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				corsOrigins = append(corsOrigins, trimmed)
			}
		}
	}

	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return nil, errors.New("DATABASE_URL environment variable is not set")
	}

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		return nil, errors.New("JWT_SECRET environment variable is not set")
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	return &Config{
		ClientID:    clientID,
		CORSOrigins: corsOrigins,
		DatabaseURL: dsn,
		JWTSecret:   []byte(jwtSecret),
		Port:        port,
	}, nil
}
