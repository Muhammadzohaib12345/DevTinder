# DevTinder Apis

## authRouter
- POST /signup -Done
- POST /login - Done
- POST /logout - Done
- POST /forgotPassword - Done
- POST /resetPassword - Done

## profileRouter
- GET /profile/view - Done
- PATCH /profile/edit - Done
- PATCH /profile/changePassword - Done

## connectionRequestRouter
- POST /request/send/interested: userId
- POST /request/send/ignored: userId
- POST /request/review/accepted: requestId
- POST /request/review/rejected: requestId

## userRouter
- GET /user/connections
- GET /user/request/received
- GET /user/feed - Gets you the profiles of the other users 

StatusOfRequest: ignore, interested
StatusOfReviewRequest: accepeted, rejected