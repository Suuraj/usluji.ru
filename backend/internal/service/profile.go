package service

import (
	"context"
	"usluji/internal/api"
	"usluji/internal/catalog"
	"usluji/internal/repository"
)

type ProfileService struct {
	users  repository.UserRepository
	orders repository.OrderRepository
}

func NewProfileService(users repository.UserRepository, orders repository.OrderRepository) *ProfileService {
	return &ProfileService{
		users:  users,
		orders: orders,
	}
}

func (s *ProfileService) GetProfile(ctx context.Context, viewerID, profileID string, hideOrders bool) (api.ProfileDetailResponse, error) {
	u, err := s.users.GetProfileByID(ctx, viewerID, profileID)
	if err != nil {
		return api.ProfileDetailResponse{}, err
	}

	orders := make([]api.Order, 0)
	if !hideOrders {
		orders, err = s.orders.ListOrdersByUserID(ctx, profileID, 20, 0)
		if err != nil {
			return api.ProfileDetailResponse{}, err
		}
	}

	return api.ProfileDetailResponse{Profile: u, Orders: orders}, nil
}

func (s *ProfileService) ListProfiles(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, page int) ([]api.User, error) {
	limit := 20
	offset := (page - 1) * limit
	return s.users.ListProfiles(ctx, lat, lng, radius, filters, limit, offset)
}

func (s *ProfileService) UpdateProfile(ctx context.Context, userID string, req api.UpdateProfileRequest) error {
	return s.users.UpdateProfile(ctx, userID, req)
}
