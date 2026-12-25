package config

import "testing"

func setRequiredConfig(t *testing.T) {
	t.Helper()
	t.Setenv("DATABASE_URL", "postgres://localhost/test")
	t.Setenv("JWT_SECRET", "test-secret")
}

func TestTelegramClientID(t *testing.T) {
	setRequiredConfig(t)
	for _, id := range []string{"456", "dev"} {
		t.Setenv("CLIENT_ID", id)
		cfg, err := Load()
		if err != nil || cfg.ClientID != id {
			t.Fatalf("expected CLIENT_ID %q, got error %v", id, err)
		}
	}
	for _, id := range []string{"", "0", "123:example", "invalid"} {
		t.Setenv("CLIENT_ID", id)
		if _, err := Load(); err == nil {
			t.Fatalf("accepted invalid CLIENT_ID %q", id)
		}
	}
}
