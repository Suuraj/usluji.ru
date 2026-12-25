package service

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
	"usluji/internal/api"
	"usluji/internal/auth"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/go-jose/go-jose/v4"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

func TestTelegramLogin(t *testing.T) {
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	users := &mockUserRepo{upsertedUserID: uuid.NewString()}
	svc := NewAuthService(users, auth.NewTokenService([]byte("test")), "12345")
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"keys": []any{
			map[string]string{"alg": "ES256K", "kty": "EC", "crv": "secp256k1"},
			jose.JSONWebKey{Key: &key.PublicKey, Algorithm: oidc.ES256, Use: "sig"},
		}})
	}))
	defer server.Close()
	svc.verifier = telegramVerifier(svc.clientID, oidc.NewRemoteKeySet(t.Context(), server.URL))
	login, ok := svc.StartLogin()
	if !ok || login.ClientId != "12345" || login.Nonce == "" {
		t.Fatal("missing login configuration")
	}
	issue := func(changes jwt.MapClaims) api.TelegramAuthRequest {
		t.Helper()
		claims := jwt.MapClaims{"sub": "subject", "id": 123, "name": "Иван", "iss": telegramIssuer, "aud": login.ClientId, "nonce": login.Nonce, "iat": time.Now().Unix(), "exp": time.Now().Add(time.Minute).Unix()}
		for k, v := range changes {
			claims[k] = v
		}
		raw, err := jwt.NewWithClaims(jwt.SigningMethodES256, claims).SignedString(key)
		if err != nil {
			t.Fatal(err)
		}
		return api.TelegramAuthRequest{IdToken: raw}
	}
	for k, v := range (jwt.MapClaims{"exp": 1, "aud": "other", "iss": "other", "nonce": "other", "id": 0, "iat": 1}) {
		if _, err := svc.AuthenticateTelegram(t.Context(), issue(jwt.MapClaims{k: v})); !errors.Is(err, ErrUnauthorized) {
			t.Fatalf("expected rejection for %s", k)
		}
	}
	if users.upsertedName != "" {
		t.Fatal("unexpected profile write")
	}
	req := issue(nil)
	forged := req
	parts := strings.Split(req.IdToken, ".")
	parts[2] = base64.RawURLEncoding.EncodeToString(make([]byte, 64))
	forged.IdToken = strings.Join(parts, ".")
	if _, err := svc.AuthenticateTelegram(t.Context(), forged); !errors.Is(err, ErrUnauthorized) {
		t.Fatal("invalid signature accepted")
	}
	res, err := svc.AuthenticateTelegram(t.Context(), req)
	if err != nil || res.Name != "Иван" || res.Token == "" || res.UserId.String() != users.upsertedUserID {
		t.Fatalf("login failed: %v", err)
	}
	if _, err = svc.AuthenticateTelegram(t.Context(), req); !errors.Is(err, ErrUnauthorized) {
		t.Fatal("nonce should expire after use")
	}
}
