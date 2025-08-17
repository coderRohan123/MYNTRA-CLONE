"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const microservices_1 = require("@nestjs/microservices");
const category_entity_1 = require("./entities/category.entity");
const subcategory_entity_1 = require("./entities/subcategory.entity");
const product_entity_1 = require("./entities/product.entity");
const attribute_entity_1 = require("./entities/attribute.entity");
const attribute_value_entity_1 = require("./entities/attribute-value.entity");
const product_variant_entity_1 = require("./entities/product-variant.entity");
const product_variant_attribute_entity_1 = require("./entities/product-variant-attribute.entity");
const catalog_controller_1 = require("./catalog.controller");
const catalog_service_1 = require("./catalog.service");
let CatalogModule = class CatalogModule {
};
exports.CatalogModule = CatalogModule;
exports.CatalogModule = CatalogModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot({
                type: 'mysql',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '3306', 10),
                username: process.env.DB_USER || 'root',
                password: process.env.DB_PASS || '124242',
                database: process.env.DB_NAME || 'catalogdb',
                entities: [
                    category_entity_1.Category,
                    subcategory_entity_1.Subcategory,
                    product_entity_1.Product,
                    attribute_entity_1.Attribute,
                    attribute_value_entity_1.AttributeValue,
                    product_variant_entity_1.ProductVariant,
                    product_variant_attribute_entity_1.ProductVariantAttribute,
                ],
                synchronize: false,
            }),
            typeorm_1.TypeOrmModule.forFeature([
                category_entity_1.Category,
                subcategory_entity_1.Subcategory,
                product_entity_1.Product,
                attribute_entity_1.Attribute,
                attribute_value_entity_1.AttributeValue,
                product_variant_entity_1.ProductVariant,
                product_variant_attribute_entity_1.ProductVariantAttribute,
            ]),
            microservices_1.ClientsModule.register([
                {
                    name: 'IMAGE_SERVICE',
                    transport: microservices_1.Transport.REDIS,
                    options: {
                        host: 'localhost',
                        port: 6379,
                    },
                },
            ]),
        ],
        controllers: [catalog_controller_1.CatalogController],
        providers: [catalog_service_1.CatalogService],
    })
], CatalogModule);
//# sourceMappingURL=catalog.module.js.map