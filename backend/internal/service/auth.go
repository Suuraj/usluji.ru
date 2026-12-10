package service

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"sort"
	"strings"
	"time"
	"usluji/internal/api"
	"usluji/internal/auth"
	"usluji/internal/repository"

	"github.com/google/uuid"
)

type AuthService struct {
	users    repository.UserRepository
	tokens   *auth.TokenService
	botToken string
	now      func() time.Time
}

func NewAuthService(users repository.UserRepository, tokens *auth.TokenService, botToken string) *AuthService {
	return &AuthService{
		users:    users,
		tokens:   tokens,
		botToken: botToken,
		now:      time.Now,
	}
}

func (s *AuthService) AuthenticateTelegram(ctx context.Context, data api.TelegramAuthRequest) (api.AuthResponse, error) {
	if !s.ValidateTelegramHash(data) {
		return api.AuthResponse{}, ErrUnauthorized
	}

	firstName := derefStr(data.FirstName)
	lastName := derefStr(data.LastName)
	username := derefStr(data.Username)
	photoUrl := derefStr(data.PhotoUrl)

	fullName := strings.TrimSpace(firstName + " " + lastName)
	userID, err := s.users.UpsertTelegramUser(ctx, data.Id, fullName, username, photoUrl)
	if err != nil {
		return api.AuthResponse{}, err
	}

	token, err := s.tokens.GenerateToken(userID)
	if err != nil {
		return api.AuthResponse{}, err
	}

	return api.AuthResponse{Token: token, UserId: uuid.MustParse(userID)}, nil
}

func (s *AuthService) ValidateTelegramHash(data api.TelegramAuthRequest) bool {
	if s.botToken == "" {
		return false
	}

	if s.now().Unix()-data.AuthDate > 86400 {
		return false
	}

	params := map[string]string{
		"id":         fmt.Sprintf("%d", data.Id),
		"auth_date":  fmt.Sprintf("%d", data.AuthDate),
		"first_name": derefStr(data.FirstName),
		"last_name":  derefStr(data.LastName),
		"username":   derefStr(data.Username),
		"photo_url":  derefStr(data.PhotoUrl),
	}

	var keys []string
	for k, v := range params {
		if v != "" {
			keys = append(keys, k+"="+v)
		}
	}
	sort.Strings(keys)
	dataCheckString := strings.Join(keys, "\n")

	sha := sha256.New()
	sha.Write([]byte(s.botToken))
	secretKey := sha.Sum(nil)

	h := hmac.New(sha256.New, secretKey)
	h.Write([]byte(dataCheckString))

	return hex.EncodeToString(h.Sum(nil)) == data.Hash
}

func derefStr(s *string) string {
	if s == nil {
		return ""
	}
	return *s
}
