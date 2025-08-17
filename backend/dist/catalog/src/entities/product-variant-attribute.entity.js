"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductVariantAttribute = void 0;
const typeorm_1 = require("typeorm");
let ProductVariantAttribute = class ProductVariantAttribute {
    id;
    variantId;
    attributeId;
    attributeValueId;
};
exports.ProductVariantAttribute = ProductVariantAttribute;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('increment', { type: 'bigint' }),
    __metadata("design:type", String)
], ProductVariantAttribute.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint' }),
    __metadata("design:type", String)
], ProductVariantAttribute.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint' }),
    __metadata("design:type", String)
], ProductVariantAttribute.prototype, "attributeId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint' }),
    __metadata("design:type", String)
], ProductVariantAttribute.prototype, "attributeValueId", void 0);
exports.ProductVariantAttribute = ProductVariantAttribute = __decorate([
    (0, typeorm_1.Entity)('product_variant_attributes')
], ProductVariantAttribute);
//# sourceMappingURL=product-variant-attribute.entity.js.map