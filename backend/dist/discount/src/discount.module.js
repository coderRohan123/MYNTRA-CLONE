"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscountModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const discount_entity_1 = require("./entities/discount.entity");
const user_discount_usage_entity_1 = require("./entities/user-discount-usage.entity");
const discount_controller_1 = require("./discount.controller");
const discount_service_1 = require("./discount.service");
let DiscountModule = class DiscountModule {
};
exports.DiscountModule = DiscountModule;
exports.DiscountModule = DiscountModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot({
                type: 'mysql',
                host: process.env.DB_HOST || '127.0.0.1',
                port: parseInt(process.env.DB_PORT || '3306', 10),
                username: process.env.DB_USER || 'root',
                password: process.env.DB_PASS || '124242',
                database: process.env.DISCOUNT_DB_NAME || 'discountdb',
                entities: [discount_entity_1.Discount, user_discount_usage_entity_1.UserDiscountUsage],
                synchronize: false,
            }),
            typeorm_1.TypeOrmModule.forFeature([discount_entity_1.Discount, user_discount_usage_entity_1.UserDiscountUsage]),
        ],
        controllers: [discount_controller_1.DiscountController],
        providers: [discount_service_1.DiscountService],
        exports: [discount_service_1.DiscountService],
    })
], DiscountModule);
//# sourceMappingURL=discount.module.js.map