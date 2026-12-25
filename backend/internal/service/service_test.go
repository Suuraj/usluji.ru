package service

import (
	"context"
	"errors"
	"testing"
	"usluji/internal/api"
	"usluji/internal/catalog"
	"usluji/internal/repository"

	"github.com/google/uuid"
)

type mockResponseRepo struct {
	repository.ResponseRepository
	offers         []api.Response
	sent           []api.Response
	orderResponses []api.Response
	myResponses    []api.Response
	updateErr      error
}

func (m *mockResponseRepo) ListSentOffers(ctx context.Context, userID string, page int) ([]api.Response, error) {
	return m.sent, nil
}

func (m *mockResponseRepo) ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error) {
	return m.orderResponses, nil
}

func (m *mockResponseRepo) ListMyResponses(ctx context.Context, userID string, kind api.ResponseType, page *int) ([]api.Response, error) {
	if kind == api.Offer {
		return m.offers, nil
	}
	return m.myResponses, nil
}

func (m *mockResponseRepo) UpdateStatus(ctx context.Context, responseID, ownerID string, status api.UpdateResponseStatusRequestStatus) error {
	return m.updateErr
}

type mockUserRepo struct {
	upsertedUserID string
	upsertedName   string
}

func (m *mockUserRepo) UpsertTelegramUser(ctx context.Context, tgID int64, name string, username, photoURL *string) (string, error) {
	m.upsertedName = name
	return m.upsertedUserID, nil
}

func (m *mockUserRepo) GetProfileByID(ctx context.Context, viewerID, profileID string) (api.User, error) {
	return api.User{}, nil
}

func (m *mockUserRepo) ListProfiles(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.User, error) {
	return nil, nil
}

func (m *mockUserRepo) UpdateProfile(ctx context.Context, userID string, req api.UpdateProfileRequest) error {
	return nil
}

func strPtr(s string) *string {
	return &s
}

func TestResponseService_TgUsernamePrivacy(t *testing.T) {
	viewerID := uuid.New()
	otherUserID := uuid.New()

	makeResponses := func() []api.Response {
		return []api.Response{
			{
				Id:         uuid.New(),
				UserId:     otherUserID,
				Status:     api.ResponseStatusPending,
				TgUsername: strPtr("secret_pending"),
			},
			{
				Id:         uuid.New(),
				UserId:     otherUserID,
				Status:     api.ResponseStatusRejected,
				TgUsername: strPtr("secret_rejected"),
			},
			{
				Id:         uuid.New(),
				UserId:     otherUserID,
				Status:     api.ResponseStatusAccepted,
				TgUsername: strPtr("visible_accepted"),
			},
			{
				Id:         uuid.New(),
				UserId:     viewerID,
				Status:     api.ResponseStatusPending,
				TgUsername: strPtr("visible_self"),
			},
		}
	}

	repo := &mockResponseRepo{
		offers:         makeResponses(),
		sent:           makeResponses(),
		orderResponses: makeResponses(),
		myResponses:    makeResponses(),
	}
	svc := NewResponseService(repo)

	tests := []struct {
		name string
		call func() ([]api.Response, error)
	}{
		{
			name: "ListMyOffers",
			call: func() ([]api.Response, error) {
				return svc.ListMyResponses(t.Context(), viewerID.String(), api.Offer, nil)
			},
		},
		{
			name: "ListSentOffers",
			call: func() ([]api.Response, error) { return svc.ListSentOffers(t.Context(), viewerID.String(), 1) },
		},
		{
			name: "ListOrderResponses",
			call: func() ([]api.Response, error) {
				return svc.ListOrderResponses(context.Background(), viewerID.String(), uuid.New().String())
			},
		},
		{
			name: "ListMyResponses",
			call: func() ([]api.Response, error) {
				return svc.ListMyResponses(t.Context(), viewerID.String(), api.Apply, nil)
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			res, err := tc.call()
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if len(res) != 4 {
				t.Fatalf("expected 4 responses, got %d", len(res))
			}
			if res[0].TgUsername != nil {
				t.Errorf("expected pending tg_username to be nil, got %q", *res[0].TgUsername)
			}
			if res[1].TgUsername != nil {
				t.Errorf("expected rejected tg_username to be nil, got %q", *res[1].TgUsername)
			}
			if res[2].TgUsername == nil || *res[2].TgUsername != "visible_accepted" {
				t.Errorf("expected accepted tg_username to be visible_accepted, got %v", res[2].TgUsername)
			}
			if res[3].TgUsername == nil || *res[3].TgUsername != "visible_self" {
				t.Errorf("expected self tg_username to be visible_self, got %v", res[3].TgUsername)
			}
		})
	}
}

func TestResponseService_UpdateStatusValidation(t *testing.T) {
	ctx := context.Background()
	svc := NewResponseService(&mockResponseRepo{})

	if err := svc.UpdateStatus(ctx, "resp-1", "owner-1", "invalid"); !errors.Is(err, ErrInvalidStatus) {
		t.Fatalf("expected ErrInvalidStatus, got %v", err)
	}
	if err := svc.UpdateStatus(ctx, "resp-1", "owner-1", api.UpdateResponseStatusRequestStatusAccepted); err != nil {
		t.Fatalf("expected nil error for accepted, got %v", err)
	}
	if err := svc.UpdateStatus(ctx, "resp-1", "owner-1", api.UpdateResponseStatusRequestStatusRejected); err != nil {
		t.Fatalf("expected nil error for rejected, got %v", err)
	}
}
