package service

import (
	"context"
	"usluji/internal/api"
	"usluji/internal/repository"
)

type OrderService struct {
	orders repository.OrderRepository
}

func NewOrderService(orders repository.OrderRepository) *OrderService {
	return &OrderService{orders: orders}
}

func (s *OrderService) CreateOrder(ctx context.Context, userID string, req api.CreateOrderRequest) (string, error) {
	return s.orders.CreateOrder(ctx, userID, req)
}

func (s *OrderService) GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error) {
	return s.orders.GetOrderByID(ctx, viewerID, orderID)
}

func (s *OrderService) ListOrders(ctx context.Context, lat, lng, radius float64, page int) ([]api.Order, error) {
	limit := 20
	offset := (page - 1) * limit
	return s.orders.ListOrders(ctx, lat, lng, radius, limit, offset)
}
