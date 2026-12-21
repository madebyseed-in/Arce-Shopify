import { useEffect, useState } from 'react';
import { ALL_CATALOG_PRODUCTS, Product } from '../data/catalog';
import {
  ORDER_STATUS_STEPS,
  type CustomerProfile,
  type OrderRecord,
  type OrderStatus,
  type SavedAddress,
} from '../data/account';
import { EditorialSiteHeader, type AppRoute } from './EditorialSiteHeader';
import { EditorialSiteFooter } from './EditorialSiteFooter';
import { ResilientImage } from './ResilientImage';
import {
  ArrowForward,
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from './Icons';

interface AccountPageProps {
  profile: CustomerProfile;
  orders: OrderRecord[];
  cartCount: number;
  cartPulse?: boolean;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAddProduct: (product: Product) => void;
  onReorder: (order: OrderRecord) => void;
  onUpdateProfile: (next: CustomerProfile) => void;
  onSignOut: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
}

type AccountTab = 'orders' | 'addresses' | 'wishlist' | 'settings';
type OrderFilter = 'All' | OrderStatus;

export function AccountPage({
  profile,
  orders,
  cartCount,
  cartPulse = false,
  onNavigate,
  onSelectProduct,
  onQuickAddProduct,
  onReorder,
  onUpdateProfile,
  onSignOut,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: AccountPageProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('All');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(
    orders[0]?.orderNumber || null
  );

  // Address form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrName, setAddrName] = useState(`${profile.firstName} ${profile.lastName}`);
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrPhone, setAddrPhone] = useState(profile.phone);

  // Settings form state
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [scentPref, setScentPref] = useState(profile.scentPreference);
  const [newsletter, setNewsletter] = useState(profile.newsletterSubscribed);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const filteredOrders =
    orderFilter === 'All' ? orders : orders.filter((o) => o.status === orderFilter);
  const wishlistProducts = ALL_CATALOG_PRODUCTS.filter((p) =>
    profile.wishlistIds.includes(p.id)
  );

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim() || !addrCity.trim() || !addrPostal.trim()) return;
    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || 'Address',
      fullName: addrName.trim() || `${profile.firstName} ${profile.lastName}`,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPostal.trim(),
      country: 'United States',
      phone: addrPhone.trim(),
      isDefault: profile.addresses.length === 0,
    };
    onUpdateProfile({
      ...profile,
      addresses: [...profile.addresses, newAddr],
    });
    setAddrLabel('');
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrPostal('');
    setShowAddAddress(false);
  };

  const handleSetDefaultAddress = (id: string) => {
    onUpdateProfile({
      ...profile,
      addresses: profile.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    });
  };

  const handleDeleteAddress = (id: string) => {
    const remaining = profile.addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    onUpdateProfile({ ...profile, addresses: remaining });
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = profile.wishlistIds.includes(productId);
    onUpdateProfile({
      ...profile,
      wishlistIds: exists
        ? profile.wishlistIds.filter((id) => id !== productId)
        : [...profile.wishlistIds, productId],
    });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      firstName: firstName.trim() || profile.firstName,
      lastName: lastName.trim(),
      email: email.trim() || profile.email,
      phone: phone.trim(),
      scentPreference: scentPref,
      newsletterSubscribed: newsletter,
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 3000);
  };

  const statusTextColor = (status: OrderStatus) => {
    if (status === 'Delivered') return 'text-of-our-own';
    if (status === 'Shipped') return 'text-moon-dust';
    return 'text-nostalgia';
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
      <EditorialSiteHeader
        theme="dark"
        activeRoute="account"
        cartCount={cartCount}
        cartPulse={cartPulse}
        isSignedIn
        onNavigate={onNavigate}
        onOpenSearch={onOpenSearch}
        onOpenCart={onOpenCart}
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <main className="flex-1">
        {/* DARK EDITORIAL PROFILE HEADER BAND */}
        <section className="bg-dark-surface text-dark-on-surface py-12 sm:py-16 border-b border-dark-outline-variant/40">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-page-margin flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-dark-on-surface-variant">
                  Member Since {profile.memberSince} · {profile.email}
                </p>
                <h1
                  className="font-display font-normal text-light-surface leading-[1.05]"
                  style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
                >
                  Welcome back, {profile.firstName}.
                </h1>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="btn-snappy w-fit inline-flex items-center gap-2.5 border border-dark-outline-variant px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-dark-on-surface hover:bg-light-surface hover:text-dark-surface transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Clean Summary Row (no pill clusters, hairline separated) */}
            <div className="grid grid-cols-3 gap-6 border-t border-dark-outline-variant/40 pt-6 max-w-2xl">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-widest text-dark-on-surface-variant">
                  Orders
                </span>
                <span className="font-display text-[28px] sm:text-[34px] text-light-surface tabular-nums leading-none">
                  {orders.length}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-widest text-dark-on-surface-variant">
                  Saved Scents
                </span>
                <span className="font-display text-[28px] sm:text-[34px] text-light-surface tabular-nums leading-none">
                  {wishlistProducts.length}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-widest text-dark-on-surface-variant">
                  Total Spent
                </span>
                <span className="font-display text-[28px] sm:text-[34px] text-light-surface tabular-nums leading-none">
                  ${totalSpent.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* TAB NAVIGATION */}
        <div className="border-b border-light-outline-variant bg-light-surface">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-page-margin flex items-center gap-6 sm:gap-8 overflow-x-auto">
            {(
              [
                { id: 'orders', label: 'Order History', icon: Package },
                { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
                { id: 'wishlist', label: 'Wishlist', icon: Heart },
                { id: 'settings', label: 'Profile Settings', icon: User },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`py-4 inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-widest border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB CONTENT */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-page-margin py-10 sm:py-14">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <section className="flex flex-col gap-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                  Order History
                </h2>

                <div className="flex flex-wrap items-center gap-4">
                  {(['All', 'Processing', 'Shipped', 'Delivered'] as OrderFilter[]).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setOrderFilter(filter)}
                      className={`font-mono text-[11px] uppercase tracking-widest pb-1 border-b transition-colors cursor-pointer whitespace-nowrap ${
                        orderFilter === filter
                          ? 'border-light-primary text-light-on-surface'
                          : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="border border-light-outline-variant p-10 flex flex-col gap-3 items-start">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {orders.length === 0
                      ? 'You haven’t placed any orders yet.'
                      : `No orders found matching “${orderFilter}”.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'worlds')}
                    className="font-mono text-mono-sm uppercase tracking-widest underline underline-offset-4 cursor-pointer"
                  >
                    Browse Signature Scents
                  </button>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
                  {filteredOrders.map((order) => {
                    const isOpen = expandedOrder === order.orderNumber;
                    const currentStageIdx = ORDER_STATUS_STEPS.indexOf(order.status);
                    return (
                      <article key={order.orderNumber} className="py-6 flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          <div className="md:col-span-3 flex flex-col gap-1">
                            <span className="font-mono text-body-sm font-medium text-light-on-surface tabular-nums">
                              {order.orderNumber}
                            </span>
                            <span className="font-body text-[12px] text-light-on-surface-variant">
                              {order.date}
                            </span>
                          </div>

                          <div className="md:col-span-3 flex flex-col gap-1">
                            <span
                              className={`font-mono text-[11px] uppercase tracking-widest ${statusTextColor(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                            <span className="font-body text-[12px] text-light-on-surface-variant">
                              {order.items.reduce((sum, i) => sum + i.qty, 0)}{' '}
                              {order.items.reduce((sum, i) => sum + i.qty, 0) === 1
                                ? 'item'
                                : 'items'}{' '}
                              · {order.carrier}
                            </span>
                          </div>

                          <div className="md:col-span-2">
                            <span className="font-mono text-body-md text-light-on-surface tabular-nums">
                              ${order.total.toFixed(2)}
                            </span>
                          </div>

                          <div className="md:col-span-4 flex flex-wrap md:justify-end items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onReorder(order)}
                              className="btn-snappy border border-light-outline px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-light-on-surface hover:border-light-primary cursor-pointer whitespace-nowrap"
                            >
                              Reorder
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrder(isOpen ? null : order.orderNumber)
                              }
                              className="btn-snappy bg-light-primary text-light-on-primary px-4 py-2 font-mono text-[11px] uppercase tracking-widest hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
                            >
                              {isOpen ? 'Hide Details' : 'View Details'}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="bg-light-surface-container-low p-5 sm:p-7 flex flex-col gap-7">
                            {/* Fulfillment Timeline */}
                            <div className="flex flex-col gap-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface">
                                  Shipment Tracking
                                </span>
                                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                                  {order.trackingNumber}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {ORDER_STATUS_STEPS.map((stage, idx) => {
                                  const reached = idx <= currentStageIdx;
                                  return (
                                    <div
                                      key={stage}
                                      className={`pt-2.5 border-t-2 ${
                                        reached
                                          ? 'border-light-primary text-light-on-surface'
                                          : 'border-light-outline-variant text-light-on-surface-variant'
                                      }`}
                                    >
                                      <span className="font-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-1">
                                        {reached && <Check className="w-3 h-3" />}
                                        <span>{stage}</span>
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Itemized products + totals */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                              <div className="lg:col-span-7 divide-y divide-light-outline-variant/70 border-t border-b border-light-outline-variant/70">
                                {order.items.map((item) => (
                                  <div
                                    key={`${order.orderNumber}-${item.id}-${item.variant}`}
                                    className="py-3.5 flex items-center gap-4"
                                  >
                                    <div className="w-12 h-14 bg-light-surface-container-lowest shrink-0 overflow-hidden">
                                      {item.image && (
                                        <ResilientImage
                                          src={item.image}
                                          alt={item.name}
                                          fallbackTitle={item.name}
                                          className="w-full h-full object-contain p-1"
                                        />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-title text-body-sm font-medium text-light-on-surface truncate">
                                        {item.name}
                                      </p>
                                      <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                                        {item.variant} · Qty {item.qty}
                                      </p>
                                    </div>
                                    <span className="font-mono text-body-sm tabular-nums text-light-on-surface">
                                      ${(item.price * item.qty).toFixed(2)}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="lg:col-span-5 flex flex-col gap-5 text-body-sm">
                                <div>
                                  <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant block mb-1">
                                    Delivered To
                                  </span>
                                  <p className="text-light-on-surface">{order.shippingAddress}</p>
                                </div>
                                <div>
                                  <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant block mb-1">
                                    Payment &amp; Method
                                  </span>
                                  <p className="text-light-on-surface">
                                    {order.paymentMethod} · {order.shippingMethod}
                                  </p>
                                </div>
                                <div className="border-t border-light-outline-variant/70 pt-3 flex flex-col gap-1.5">
                                  <div className="flex justify-between text-light-on-surface-variant">
                                    <span>Subtotal</span>
                                    <span className="font-mono tabular-nums">${order.subtotal.toFixed(2)}</span>
                                  </div>
                                  {order.discount > 0 && (
                                    <div className="flex justify-between text-of-our-own">
                                      <span>Discount</span>
                                      <span className="font-mono tabular-nums">−${order.discount.toFixed(2)}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between text-light-on-surface-variant">
                                    <span>Shipping</span>
                                    <span className="font-mono tabular-nums">
                                      {order.shippingCost === 0
                                        ? 'Complimentary'
                                        : `$${order.shippingCost.toFixed(2)}`}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-light-on-surface-variant">
                                    <span>Tax</span>
                                    <span className="font-mono tabular-nums">${order.tax.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between pt-2 border-t border-light-outline-variant/70 font-medium text-light-on-surface">
                                    <span>Total</span>
                                    <span className="font-mono tabular-nums">${order.total.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* SAVED ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <section className="flex flex-col gap-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAddress((prev) => !prev)}
                  className="btn-snappy inline-flex items-center gap-2 bg-light-primary text-light-on-primary px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddAddress ? 'Cancel' : 'Add Address'}</span>
                </button>
              </div>

              {showAddAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="border border-light-outline-variant bg-light-surface-container-low p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                      Label
                    </span>
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Home, Office, Studio..."
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                      Recipient Name
                    </span>
                    <input
                      type="text"
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                      Street Address
                    </span>
                    <input
                      required
                      type="text"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                      City
                    </span>
                    <input
                      required
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                        State
                      </span>
                      <input
                        type="text"
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                        ZIP Code
                      </span>
                      <input
                        required
                        type="text"
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                      Phone
                    </span>
                    <input
                      type="tel"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="btn-snappy bg-light-primary text-light-on-primary px-7 py-3 font-mono text-mono-sm uppercase tracking-widest cursor-pointer"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {profile.addresses.length === 0 && !showAddAddress ? (
                <div className="border border-light-outline-variant p-10 flex flex-col gap-4 items-start">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    You haven&apos;t saved any shipping addresses yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(true)}
                    className="btn-snappy bg-light-primary text-light-on-primary px-6 py-3 font-mono text-mono-sm uppercase tracking-widest cursor-pointer"
                  >
                    Add Your First Address
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {profile.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface">
                          {addr.label}
                          {addr.isDefault ? ' · Default Shipping' : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label={`Remove ${addr.label} address`}
                          className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="font-title text-body-md text-light-on-surface mt-2">
                        {addr.fullName}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                        {addr.street}
                        {addr.apartment ? `, ${addr.apartment}` : ''}
                        <br />
                        {addr.city}, {addr.state} {addr.postalCode}
                        <br />
                        {addr.country}
                      </p>
                      {addr.phone && (
                        <p className="font-mono text-[12px] text-light-on-surface-variant pt-1 tabular-nums">
                          {addr.phone}
                        </p>
                      )}
                    </div>

                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="w-fit font-mono text-[11px] uppercase tracking-widest underline underline-offset-4 text-light-on-surface hover:opacity-75 cursor-pointer"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <section className="flex flex-col gap-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                  Saved Scents ({wishlistProducts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'worlds')}
                  className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest underline underline-offset-4 cursor-pointer"
                >
                  <span>Browse All</span>
                  <ArrowForward className="w-3.5 h-3.5" />
                </button>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="border border-light-outline-variant p-10 flex flex-col gap-4 items-start">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    You haven&apos;t saved any scents yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'worlds')}
                    className="btn-snappy bg-light-primary text-light-on-primary px-6 py-3 font-mono text-mono-sm uppercase tracking-widest cursor-pointer"
                  >
                    Explore Scents
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProducts.map((prod) => (
                    <article
                      key={prod.id}
                      className="border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(prod)}
                        className="aspect-[4/3] bg-light-surface-container-low overflow-hidden cursor-pointer"
                      >
                        <ResilientImage
                          src={prod.image}
                          alt={prod.alt}
                          fallbackTitle={prod.shortName}
                          className="w-full h-full object-contain p-4"
                        />
                      </button>
                      <div className="flex flex-col gap-1 flex-1">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {prod.name}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {prod.subtitle}
                        </p>
                        <p className="font-mono text-body-sm text-light-on-surface pt-1 tabular-nums">
                          {prod.defaultVariant} · ${prod.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => onQuickAddProduct(prod)}
                          className="btn-snappy flex-1 bg-light-primary text-light-on-primary py-2.5 px-4 font-mono text-[11px] uppercase tracking-widest cursor-pointer"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleWishlist(prod.id)}
                          aria-label={`Remove ${prod.name} from wishlist`}
                          className="btn-snappy w-10 h-10 border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* PROFILE SETTINGS TAB */}
          {activeTab === 'settings' && (
            <section className="max-w-2xl flex flex-col gap-8">
              <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                Profile Settings
              </h2>

              <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      First Name
                    </span>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      Last Name
                    </span>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    Phone Number
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    Preferred Scent Family
                  </span>
                  <select
                    value={scentPref}
                    onChange={(e) =>
                      setScentPref(e.target.value as CustomerProfile['scentPreference'])
                    }
                    className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                  >
                    <option value="Fresh & Citrusy">Fresh &amp; Citrusy</option>
                    <option value="Woody & Smoky">Woody &amp; Smoky</option>
                    <option value="Floral & Creamy">Floral &amp; Creamy</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-3 pt-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="w-4 h-4 accent-light-primary"
                  />
                  <span className="font-body text-body-sm text-light-on-surface">
                    Receive early access to small-batch drops &amp; studio notes
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-4 pt-3">
                  <button
                    type="submit"
                    className="btn-snappy bg-light-primary text-light-on-primary px-8 py-3.5 font-mono text-mono-sm uppercase tracking-widest cursor-pointer"
                  >
                    Save Changes
                  </button>
                  {settingsSaved && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm uppercase tracking-wider text-of-our-own">
                      <Check className="w-4 h-4" />
                      <span>Profile updated</span>
                    </span>
                  )}
                </div>
              </form>
            </section>
          )}
        </div>
      </main>

      <EditorialSiteFooter
        isSignedIn
        onNavigate={onNavigate}
        onOpenCart={onOpenCart}
      />
    </div>
  );
}
