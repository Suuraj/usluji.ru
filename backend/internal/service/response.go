package service

import (
	"context"
	"usluji/internal/api"
	"usluji/internal/repository"
)

type ResponseService struct {
	responses repository.ResponseRepository
}

func NewResponseService(responses repository.ResponseRepository) *ResponseService {
	return &ResponseService{responses: responses}
}

func (s *ResponseService) CreateApply(ctx context.Context, orderID, userID string) error {
	return s.responses.CreateApply(ctx, orderID, userID)
}

func (s *ResponseService) CreateOffer(ctx context.Context, fromUserID, toUserID, orderID string) error {
	return s.responses.CreateOffer(ctx, fromUserID, toUserID, orderID)
}

func (s *ResponseService) UpdateStatus(ctx context.Context, responseID, userID string, status api.UpdateResponseStatusRequestStatus) error {
	switch status {
	case api.UpdateResponseStatusRequestStatusAccepted, api.UpdateResponseStatusRequestStatusRejected:
	default:
		return ErrInvalidStatus
	}

	return s.responses.UpdateStatus(ctx, responseID, userID, status)
}

func (s *ResponseService) DeleteResponse(ctx context.Context, responseID, userID string) error {
	return s.responses.DeleteResponse(ctx, responseID, userID)
}

func (s *ResponseService) ActivityCounts(ctx context.Context, userID string) (api.ActivityCounts, error) {
	return s.responses.ActivityCounts(ctx, userID)
}

func (s *ResponseService) ListSentOffers(ctx context.Context, userID string, page int) ([]api.Response, error) {
	responses, err := s.responses.ListSentOffers(ctx, userID, page)
	if err != nil {
		return nil, err
	}
	return visibleContacts(responses, userID), nil
}

func (s *ResponseService) ListMyResponses(ctx context.Context, userID string, kind api.ResponseType, page *int) ([]api.Response, error) {
	responses, err := s.responses.ListMyResponses(ctx, userID, kind, page)
	if err != nil {
		return nil, err
	}
	return visibleContacts(responses, userID), nil
}

func (s *ResponseService) ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error) {
	responses, err := s.responses.ListOrderResponses(ctx, ownerID, orderID)
	if err != nil {
		return nil, err
	}
	return visibleContacts(responses, ownerID), nil
}

func visibleContacts(responses []api.Response, viewerID string) []api.Response {
	for i := range responses {
		if responses[i].Status != api.ResponseStatusAccepted && responses[i].UserId.String() != viewerID {
			responses[i].TgUsername = nil
		}
	}
	return responses
}
