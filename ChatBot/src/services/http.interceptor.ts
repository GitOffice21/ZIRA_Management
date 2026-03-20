import { HttpInterceptorFn } from '@angular/common/http';

export const httpConfigInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem('token');

  if (token && !request.headers.has('Authorization')) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(request);
};
