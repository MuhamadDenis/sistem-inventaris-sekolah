const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Sistem Inventaris Sekolah',
      version: '1.0.0',
      description: 'Dokumentasi Backend API untuk Sistem Inventaris Sekolah',
    },
    // Urutan tag secara global di sini memastikan Swagger UI mengurutkannya dengan benar
    tags: [
      { name: 'Auth', description: 'Manajemen Autentikasi Pengguna' },
      { name: 'Categories', description: 'Manajemen Kategori Barang Inventaris' },
      { name: 'Item (Barang)', description: 'Manajemen Data Barang Inventaris' },
      { name: 'Loan (Peminjaman)', description: 'Manajemen Peminjaman Barang' },
      { name: 'Return (Pengembalian)', description: 'Manajemen Pengembalian Barang' },
      { name: 'Activity Log', description: 'Pencatatan Aktivitas Sistem' },
      { name: 'External Callback', description: 'Integrasi Sistem Eksternal & Callback Aktivitas (API Key)' },
    ],
    servers: [
      {
        url: 'https://sistem-inventaris-sekolah-orpin.vercel.app',
        description: 'Production Server (Vercel)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Masukkan JWT token (format: Bearer <token>)',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API Key untuk endpoint callback eksternal',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d1' },
            name: { type: 'string', example: 'Budi Santoso' },
            email: { type: 'string', example: 'budi@sekolah.sch.id' },
            role: { type: 'string', enum: ['admin', 'user'], example: 'user' },
            archived: { type: 'boolean', example: false },
            created_by: { type: 'string', nullable: true, example: null },
            updated_by: { type: 'string', nullable: true, example: null },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Category: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d2' },
            name: { type: 'string', example: 'Elektronik' },
            description: { type: 'string', example: 'Perangkat elektronik inventaris sekolah' },
            archived: { type: 'boolean', example: false },
          },
        },
        Item: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d3' },
            name: { type: 'string', example: 'Laptop ASUS' },
            category: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d2' },
            stock: { type: 'integer', example: 10 },
            condition: { type: 'string', enum: ['baik', 'rusak ringan', 'rusak berat'], example: 'baik' },
            archived: { type: 'boolean', example: false },
          },
        },
        Loan: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d4' },
            item: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d3' },
            user: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d1' },
            quantity: { type: 'integer', example: 1 },
            status: {
              type: 'string',
              enum: ['pending', 'approved', 'borrowed', 'returned', 'rejected', 'overdue'],
              example: 'pending',
            },
            item_snapshot: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'Laptop ASUS' },
                category_name: { type: 'string', example: 'Elektronik' },
              },
            },
          },
        },
        Return: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d5' },
            loan: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d4' },
            user: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d1' },
            condition: { type: 'string', enum: ['baik', 'rusak ringan', 'rusak berat'], example: 'baik' },
            status: { type: 'string', example: 'pending' },
          },
        },
      },
    },
  },
  apis: ['./route/*.js', './controller/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

const swaggerDocs = (app) => {
  const swaggerUiOptions = {
    customSiteTitle: 'Api docs - inventaris sekolah',
    customCss: '.swagger-ui .topbar { display: none }',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
    ],
    customCssUrl: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
    ],
  };

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
};

module.exports = swaggerDocs;