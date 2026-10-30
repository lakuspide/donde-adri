import { TestBed } from '@angular/core/testing';
import { CheckoutDrawerComponent } from './checkout-drawer.component';
import { CartService } from '../services/cart.service';

const clickEvent = () =>
  ({
    stopPropagation: vi.fn(),
    currentTarget: document.createElement('button'),
  }) as unknown as MouseEvent;

describe('CheckoutDrawerComponent', () => {
  let cart: CartService;

  const setup = () => {
    TestBed.configureTestingModule({ imports: [CheckoutDrawerComponent] });
    cart = TestBed.inject(CartService);
    cart.addItem(
      { id: 'A', name: 'Item A', price: 10, description: 'd', image: 'images/catalog-1.svg' },
      2,
    );
    return TestBed.createComponent(CheckoutDrawerComponent).componentInstance;
  };

  it('shows the order summary without submitting anything', () => {
    const component = setup();
    expect(component.orderSuccess()).toBe(false);

    component.showOrderSummary(clickEvent());

    expect(component.orderSuccess()).toBe(true);
    expect(cart.items().length).toBe(1);
  });

  it('does not open the summary for an empty cart', () => {
    const component = setup();
    cart.removeItem('A');

    component.showOrderSummary(clickEvent());

    expect(component.orderSuccess()).toBe(false);
  });

  it('builds a tel: link from the restaurant phone', () => {
    const component = setup();
    expect(component.phoneHref()).toBe('tel:+34625313779');
  });
});
