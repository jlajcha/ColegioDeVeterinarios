# Sistema de Gestión de Matrículas Veterinarias NFT

## Descripción del Proyecto
Aplicación Web3 para administrar matrículas de veterinarios como tokens NFT ERC-721 en blockchain. Permite emitir, revocar y verificar el estado de matrículas utilizando tecnología blockchain.

## Características Principales

### Funcionalidades Implementadas
- ✅ **Conexión de Wallet**: Integración con MetaMask para autenticación Web3
- ✅ **Emisión de Matrículas**: Mintear nuevos NFTs de matrícula capturando CUIT y dirección de wallet
- ✅ **Revocación de Matrículas**: Revocar matrículas existentes por Token ID
- ✅ **Verificación de Estado**: Consultar si una matrícula está activa, revocada o no existe
- ✅ **Registro Local**: Almacenamiento de la relación CUIT ↔ Address ↔ Token ID en localStorage
- ✅ **Listado de Matrículas**: Visualización de todas las matrículas registradas localmente

### Diseño
- **Paleta de Colores**: Esquema violeta completo (#E3D0FF y variaciones) en toda la aplicación
- **Tipografía**: Inter (moderna y elegante) para UI, JetBrains Mono para código y direcciones
- **Componentes**: Shadcn UI con Tailwind CSS
- **Responsive**: Adaptable a diferentes tamaños de pantalla

## Stack Tecnológico

### Frontend
- **Framework**: React 18 con TypeScript
- **Router**: Wouter
- **Styling**: Tailwind CSS + Shadcn UI
- **Web3**: ethers.js v6
- **State Management**: React Query (TanStack Query v5)

### Blockchain
- **Contrato**: 0xa5ec517590696fc3b2f520a07972629ad3ef4b02
- **Wallet**: MetaMask
- **Funciones del Contrato**:
  - `mintTo(address)`: Emite nueva matrícula NFT
  - `revoke(uint256 tokenId)`: Revoca una matrícula
  - `isValid(uint256 tokenId)`: Verifica estado de matrícula

### Backend
- **Server**: Express.js (minimal, solo health check)
- **Persistencia**: localStorage (client-side)

## Estructura del Proyecto

```
client/
├── src/
│   ├── components/
│   │   ├── ConnectWallet.tsx      # Conexión MetaMask
│   │   ├── MintMatricula.tsx      # Emisión de matrículas
│   │   ├── RevokeMatricula.tsx    # Revocación
│   │   ├── CheckMatricula.tsx     # Verificación de estado
│   │   └── MatriculasList.tsx     # Listado de registros
│   ├── lib/
│   │   ├── web3.ts                # Utilidades Web3 (provider, signer, contract)
│   │   ├── config.ts              # Configuración del contrato (ABI, address)
│   │   └── storage.ts             # LocalStorage operations
│   └── pages/
│       └── home.tsx               # Página principal con tabs
shared/
└── schema.ts                       # Schemas Zod para validación
```

## Configuración y Uso

### Requisitos Previos
- MetaMask instalado en el navegador
- Conexión a la red blockchain apropiada

### Ejecutar la Aplicación
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:5000`

### Flujo de Uso
1. **Conectar Wallet**: Click en "Conectar MetaMask" y aprobar en MetaMask
2. **Emitir Matrícula**: 
   - Ir a tab "Emitir"
   - Ingresar CUIT del veterinario
   - Ingresar dirección de wallet del veterinario
   - Click en "Emitir Matrícula"
   - Confirmar transacción en MetaMask
   - El sistema guarda la relación CUIT-address-tokenId localmente
3. **Revocar Matrícula**:
   - Ir a tab "Revocar"
   - Ingresar Token ID
   - Click en "Revocar Matrícula"
   - Confirmar transacción en MetaMask
4. **Verificar Estado**:
   - Ir a tab "Verificar"
   - Ingresar Token ID
   - Click en "Verificar Estado"
   - Ver resultado: Activa, Revocada, o No Existente
5. **Ver Registro**:
   - Ir a tab "Registro"
   - Ver listado de todas las matrículas emitidas

## Almacenamiento Local

El sistema guarda en localStorage del navegador:
- ID único de registro
- CUIT del veterinario
- Dirección de wallet
- Token ID del NFT
- Fecha de creación

**Nota**: Los datos persisten solo en el navegador local. Para compartir entre dispositivos o usuarios, se necesitaría implementar backend con base de datos.

## Consideraciones de Seguridad

- ✅ Todas las transacciones requieren firma de MetaMask
- ✅ No se almacenan claves privadas
- ✅ Validación de inputs con Zod schemas
- ✅ Comunicación directa con blockchain (sin intermediarios)

## Testing

Tests automatizados cubren:
- ✅ Renderizado de componentes
- ✅ Navegación entre tabs
- ✅ Validación de formularios
- ✅ Estados de conexión de wallet
- ✅ Mensajes de error apropiados

**Limitación**: Tests automatizados no pueden probar transacciones blockchain reales (requieren MetaMask e interacción manual).

## Próximas Mejoras Potenciales

- [ ] Backend con base de datos para persistencia compartida
- [ ] Búsqueda de matrículas por CUIT o address
- [ ] Exportación de datos a CSV/JSON
- [ ] Eventos del contrato en tiempo real
- [ ] Validación automática de fechas de caducidad
- [ ] Multi-wallet support (WalletConnect, Coinbase Wallet)
- [ ] Historial de transacciones por veterinario

## Contacto y Soporte

Este sistema gestiona activos valiosos (matrículas profesionales). Asegurar:
- Respaldos regulares del localStorage
- Verificación de red blockchain correcta antes de transacciones
- Fondos suficientes para gas fees
