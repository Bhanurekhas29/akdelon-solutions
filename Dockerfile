# Build the React website, then serve it and the PHP API together with Apache.
FROM node:20-alpine AS web
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM php:8.2-apache
RUN docker-php-ext-install pdo_mysql && a2enmod rewrite headers
COPY --from=web /app/dist /var/www/html
COPY backend /var/www/backend
COPY docker/apache.conf /etc/apache2/conf-available/akdelon.conf
COPY docker/php.ini /usr/local/etc/php/conf.d/akdelon.ini
COPY docker/entrypoint.sh /entrypoint.sh
# The example config reads everything from environment variables
RUN a2enconf akdelon \
 && cp /var/www/backend/config/config.example.php /var/www/backend/config/config.php \
 && mkdir -p /var/www/backend/logs /var/www/backend/media \
 && chown -R www-data:www-data /var/www/backend/logs /var/www/backend/media \
 && chmod +x /entrypoint.sh
EXPOSE 10000
CMD ["/entrypoint.sh"]
