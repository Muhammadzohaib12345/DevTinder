# DevTinder Apis
- POST /signup
- POST /login
- POST /logout

- GET /profile/view
- PATCH /profile/edit
- PATCH /profile/password

- POST /request/send/interested: userId
- POST /request/send/ignored: userId

- POST /request/review/accepted: requestId
- POST /request/review/rejected: requestId

- GET /connections
- GET /request/received

StatusOfRequest: ignore, interested
StatusOfReviewRequest: accepeted, rejected