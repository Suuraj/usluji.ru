package service

import (
	"context"
	"errors"
	"testing"
	"usluji/internal/api"
	"usluji/internal/catalog"

	"github.com/google/uuid"
)

type mockOrderRepo struct {
	existsByIDAndUserID bool
	existsErr           error
}

func (m *mockOrderRepo) CreateOrder(ctx context.Context, userID string, req api.CreateOrderRequest) (string, error) {
	return "", nil
}

func (m *mockOrderRepo) GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error) {
	return api.Order{}, nil
}

func (m *mockOrderRepo) ListOrders(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.Order, error) {
	return nil, nil
}

func (m *mockOrderRepo) ListOrdersByUserID(ctx context.Context, userID string, limit, offset int) ([]api.Order, error) {
	return nil, nil
}

func (m *mockOrderRepo) ExistsByIDAndUserID(ctx context.Context, orderID, userID string) (bool, error) {
	return m.existsByIDAndUserID, m.existsErr
}

type mockResponseRepo struct {
	offers         []api.Response
	orderResponses []api.Response
	myResponses    []api.Response
	createOfferErr error
	updateErr      error
	deleteErr      error
}

func (m *mockResponseRepo) CreateResponse(ctx context.Context, orderID, userID, responseType string) error {
	if responseType == "offer" {
		return m.createOfferErr
	}
	return nil
}

func (m *mockResponseRepo) ListMyOffers(ctx context.Context, userID string) ([]api.Response, error) {
	return m.offers, nil
}

func (m *mockResponseRepo) ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error) {
	return m.orderResponses, nil
}

func (m *mockResponseRepo) ListMyResponses(ctx context.Context, userID string) ([]api.Response, error) {
	return m.myResponses, nil
}

func (m *mockResponseRepo) UpdateStatus(ctx context.Context, responseID, ownerID string, status api.UpdateResponseStatusRequestStatus) error {
	return m.updateErr
}

func (m *mockResponseRepo) DeleteResponse(ctx context.Context, responseID, userID string) error {
	return m.deleteErr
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
		orderResponses: makeResponses(),
		myResponses:    makeResponses(),
	}
	svc := NewResponseService(repo, &mockOrderRepo{})

	tests := []struct {
		name string
		call func() ([]api.Response, error)
	}{
		{
			name: "ListMyOffers",
			call: func() ([]api.Response, error) {
				return svc.ListMyOffers(context.Background(), viewerID.String())
			},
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
				return svc.ListMyResponses(context.Background(), viewerID.String())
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

func TestResponseService_OfferToUserOwnership(t *testing.T) {
	ctx := context.Background()

	t.Run("forbidden when caller does not own order", func(t *testing.T) {
		svc := NewResponseService(&mockResponseRepo{}, &mockOrderRepo{existsByIDAndUserID: false})
		err := svc.CreateOffer(ctx, "user-1", "user-2", "order-1")
		if !errors.Is(err, ErrForbidden) {
			t.Fatalf("expected ErrForbidden, got %v", err)
		}
	})

	t.Run("allowed when caller owns order", func(t *testing.T) {
		svc := NewResponseService(&mockResponseRepo{}, &mockOrderRepo{existsByIDAndUserID: true})
		err := svc.CreateOffer(ctx, "user-1", "user-2", "order-1")
		if err != nil {
			t.Fatalf("expected nil error, got %v", err)
		}
	})
}

func TestResponseService_UpdateStatusValidation(t *testing.T) {
	ctx := context.Background()
	svc := NewResponseService(&mockResponseRepo{}, &mockOrderRepo{})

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

func (m *mockOrderRepo) LookupOrders(ctx context.Context, ids []uuid.UUID) ([]api.Order, error) {
	return nil, nil
}
