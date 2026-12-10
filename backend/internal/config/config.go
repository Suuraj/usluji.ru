package config

import (
	"errors"
	"os"
	"strings"
)

type Config struct {
	DatabaseURL string
	JWTSecret   []byte
	CORSOrigins []string
	Port        string
}

func Load() (*Config, error) {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return nil, errors.New("DATABASE_URL environment variable is not set")
	}

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		return nil, errors.New("JWT_SECRET environment variable is not set")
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

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	return &Config{
		DatabaseURL: dsn,
		JWTSecret:   []byte(jwtSecret),
		CORSOrigins: corsOrigins,
		Port:        port,
	}, nil
}
