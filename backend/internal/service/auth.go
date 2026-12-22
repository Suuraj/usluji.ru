package service

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
	"usluji/internal/api"
	"usluji/internal/auth"
	"usluji/internal/repository"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/google/uuid"
)

const telegramIssuer = "https://oauth.telegram.org"
const loginLifetime = 10 * time.Minute

type AuthService struct {
	clientID string
	users    repository.UserRepository
	tokens   *auth.TokenService
	verifier *oidc.IDTokenVerifier
	mu       sync.Mutex
	pending  map[string]time.Time
}

func NewAuthService(users repository.UserRepository, tokens *auth.TokenService, clientID string) *AuthService {
	ctx := oidc.ClientContext(context.Background(), &http.Client{Timeout: 8 * time.Second})
	keys := oidc.NewRemoteKeySet(ctx, telegramIssuer+"/.well-known/jwks.json")
	return &AuthService{clientID: clientID, users: users, tokens: tokens, pending: make(map[string]time.Time),
		verifier: telegramVerifier(clientID, keys)}
}

func telegramVerifier(clientID string, keys oidc.KeySet) *oidc.IDTokenVerifier {
	return oidc.NewVerifier(telegramIssuer, keys, &oidc.Config{ClientID: clientID, SupportedSigningAlgs: []string{oidc.RS256, oidc.ES256}})
}

func (s *AuthService) StartLogin() (api.TelegramLogin, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.clientID == "dev" || len(s.pending) >= 10000 {
		return api.TelegramLogin{}, false
	}
	nonce := rand.Text()
	s.pending[nonce] = time.Now().Add(loginLifetime)
	time.AfterFunc(loginLifetime, func() { s.consume(nonce) })
	return api.TelegramLogin{ClientId: s.clientID, Nonce: nonce}, true
}

func (s *AuthService) consume(nonce string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	deadline := s.pending[nonce]
	delete(s.pending, nonce)
	return time.Now().Before(deadline)
}

type telegramProfile struct {
	ID       json.Number `json:"id"`
	Name     string      `json:"name"`
	Username *string     `json:"preferred_username"`
	Picture  *string     `json:"picture"`
}

func (s *AuthService) AuthenticateTelegram(ctx context.Context, data api.TelegramAuthRequest) (api.AuthResponse, error) {
	var profile telegramProfile
	var telegramID int64
	if s.clientID == "dev" && data.IdToken == "dev" {
		profile.Name = "Тестовый пользователь"
	} else {
		token, err := s.verifier.Verify(ctx, data.IdToken)
		if err != nil || token.Subject == "" || time.Since(token.IssuedAt) > loginLifetime || token.IssuedAt.After(time.Now().Add(time.Minute)) {
			return api.AuthResponse{}, ErrUnauthorized
		}
		if err := token.Claims(&profile); err != nil {
			return api.AuthResponse{}, ErrUnauthorized
		}
		telegramID, err = profile.ID.Int64()
		if err != nil || telegramID <= 0 || !s.consume(token.Nonce) {
			return api.AuthResponse{}, ErrUnauthorized
		}
	}
	name := strings.TrimSpace(profile.Name)
	if name == "" {
		name = "Пользователь"
	}
	if profile.Picture != nil {
		u, err := url.Parse(*profile.Picture)
		if err != nil || u.Scheme != "https" || u.Host == "" || len(*profile.Picture) > 200 {
			profile.Picture = nil
		}
	}
	id, err := s.users.UpsertTelegramUser(ctx, telegramID, name, profile.Username, profile.Picture)
	if err != nil {
		return api.AuthResponse{}, err
	}
	userID, err := uuid.Parse(id)
	if err != nil {
		return api.AuthResponse{}, err
	}
	session, err := s.tokens.GenerateToken(id)
	if err != nil {
		return api.AuthResponse{}, err
	}
	return api.AuthResponse{Token: session, UserId: userID, Name: name, PhotoUrl: profile.Picture}, nil
}
