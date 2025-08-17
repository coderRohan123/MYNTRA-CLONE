"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiGatewayModule = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const api_gateway_controller_1 = require("./api-gateway.controller");
const api_gateway_service_1 = require("./api-gateway.service");
const redisHost = 'localhost';
const redisPort = parseInt('6379', 10);
let ApiGatewayModule = class ApiGatewayModule {
};
exports.ApiGatewayModule = ApiGatewayModule;
exports.ApiGatewayModule = ApiGatewayModule = __decorate([
    (0, common_1.Module)({
        imports: [
            microservices_1.ClientsModule.register([
                {
                    name: 'AUTH_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'PROFILE_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'CATALOG_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'WISHLIST_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'DISCOUNT_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'CART_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'ORDER_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'REVIEW_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'IMAGE_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'NOTIFICATION_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
                {
                    name: 'PAYMENT_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: { host: redisHost, port: redisPort },
                },
            ]),
        ],
        controllers: [api_gateway_controller_1.ApiGatewayController],
        providers: [api_gateway_service_1.ApiGatewayService],
    })
], ApiGatewayModule);
//# sourceMappingURL=api-gateway.module.js.map