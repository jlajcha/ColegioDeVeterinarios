# Design Guidelines: Veterinary License NFT Management System

## Design Approach

**Utility-Focused Web3 Admin Interface**
This is a functional administrative tool for blockchain interactions. The design prioritizes clarity, efficiency, and reliability over visual sophistication. Users are administrators managing veterinary licenses on blockchain, not general consumers.

## Core Design Principles

1. **Simplicity First**: Clean, no-frills interface using vanilla HTML/CSS
2. **Functional Clarity**: Every element serves a clear purpose
3. **Trust & Security**: Professional appearance befitting blockchain transactions
4. **Status Feedback**: Clear visual confirmation of all actions and states

## Typography

**Font Stack**: System fonts for reliability
```
Primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif
Headings: 18-24px, weight 600
Body text: 14-16px, weight 400
Labels: 13-14px, weight 500
Button text: 15px, weight 500
```

## Layout System

**Spacing Units**: Use consistent 8px-based spacing
- Component padding: 16px (2 units)
- Section spacing: 24px (3 units)
- Form field gaps: 12px (1.5 units)
- Page margins: 32px (4 units)

**Container Width**: Max-width 800px, centered layout for focused interaction

## Color Palette

**Primary Blue** (Buttons & Actions): #2563eb (vibrant blue)
**Success Green**: #10b981
**Error Red**: #ef4444
**Warning Orange**: #f59e0b
**Neutral Grays**: 
- Background: #f9fafb
- Borders: #e5e7eb
- Text primary: #111827
- Text secondary: #6b7280

## Component Library

### Wallet Connection
- Large connect button (full width on mobile, centered on desktop)
- Connected state shows address in monospace font with truncation (0x1234...5678)
- Disconnected state shows clear "Connect MetaMask" call-to-action
- Warning banner if MetaMask not detected (orange background)

### Form Sections
Each module (Mint, Revoke, Verify, CUIT Registry) presented as distinct cards:
- White background with subtle border (1px #e5e7eb)
- 16px border-radius for soft corners
- 24px padding
- Clear section headers (18px, weight 600)

### Input Fields
- Full-width inputs with 12px vertical spacing
- Labels above inputs (13px, weight 500, #374151)
- Input styling: 
  - Height 44px
  - Border 1px #d1d5db
  - Border-radius 6px
  - Focus state: blue border (#2563eb) with subtle shadow
- Placeholder text in #9ca3af

### Buttons
**Primary Action** (blue):
- Background #2563eb
- Height 44px
- Border-radius 6px
- White text, weight 500
- Hover: darker blue (#1d4ed8)
- Disabled: opacity 0.5

**Secondary Actions** (if needed):
- White background, blue border and text
- Same dimensions as primary

### Status Messages
- Success: Green background (#d1fae5), green text, 12px padding, 6px radius
- Error: Red background (#fee2e2), red text
- Info: Blue background (#dbeafe), blue text
- Display above/below relevant form sections

### Data Display Table (CUIT Registry)
- Simple table with alternating row colors (#f9fafb)
- Header row with #f3f4f6 background
- Monospace font for addresses and tokenIds
- 12px cell padding
- 1px borders in #e5e7eb

## Navigation

Simple tab-based navigation at top:
- Horizontal menu with 4 sections: Conectar | Emitir | Revocar | Verificar | Registro
- Active tab: blue underline (3px), blue text
- Inactive tabs: gray text, no underline
- Hover: slight blue tint

## Responsive Behavior

**Mobile (< 768px)**:
- Single column layout
- Full-width buttons and inputs
- Reduced padding (16px page margins)
- Stacked navigation tabs if needed

**Desktop (≥ 768px)**:
- Centered 800px container
- Horizontal tab navigation
- Comfortable spacing

## Blockchain-Specific UI

**Transaction States**:
- Pending: Blue spinner icon with "Procesando transacción..."
- Success: Green checkmark with transaction hash (truncated, monospace)
- Error: Red X with error message

**Address Display**:
- Always monospace font
- Truncate long addresses: 0x1234...5678
- Copy button next to addresses (small icon)

## No Animations

Keep interface static except for:
- Loading spinners during blockchain calls
- Smooth 150ms transitions on button hover/focus states

This design creates a professional, trustworthy administrative interface optimized for blockchain transactions without unnecessary visual complexity.