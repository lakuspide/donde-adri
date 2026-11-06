import { TestBed } from '@angular/core/testing';
import { CarouselCylinderComponent } from './carousel-cylinder.component';
import { CatalogService } from './services/catalog.service';
import { CartService } from './services/cart.service';
import { DisplayCard } from './components/carousel-3d.component';
import { CatalogCategory } from './models/catalog';

/**
 * Smoke tests for the one component that orchestrates the whole screen.
 * They deliberately stay at the state level: the visual identity (the 3D
 * carousel) is not asserted here, only the transitions around it.
 */
describe('CarouselCylinderComponent', () => {
  let component: CarouselCylinderComponent;
  let catalog: CatalogService;
  let cart: CartService;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [CarouselCylinderComponent] });
    await TestBed.compileComponents();
    component = TestBed.createComponent(CarouselCylinderComponent).componentInstance;
    catalog = TestBed.inject(CatalogService);
    cart = TestBed.inject(CartService);
  });

  it('starts on the intro screen with the categories view', () => {
    expect(component.appMode()).toBe('intro');
    expect(component.viewState()).toBe('categories');
  });

  it('enters the catalog and exposes one card per category', () => {
    component.enterCatalog();

    expect(component.appMode()).toBe('catalog');
    expect(component.categoryCards().length).toBe(catalog.categories().length);
  });

  it('moves from categories to items and back', () => {
    vi.useFakeTimers();
    try {
      const card: DisplayCard = component.categoryCards()[0];

      component.onCardSelect(card);
      expect(component.isTransitioning()).toBe(true);
      vi.advanceTimersByTime(300);

      expect(component.viewState()).toBe('items');
      expect(component.activeCategory()?.id).toBe(card.id);
      expect(component.itemCards().length).toBeGreaterThan(0);

      component.goBack();
      vi.advanceTimersByTime(300);

      expect(component.viewState()).toBe('categories');
      expect(component.activeCategory()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('opening a panel sets the active box', () => {
    component.openPanel('terms');
    expect(component.activeBox()).toBe('terms');
  });

  it('opens the carousel on the house main category', () => {
    expect(component.categoryCards().slice(0, 5).map((card) => card.title)).toEqual([
      'Desayunos y aperitivos',
      'Comida rápida',
      'Platos típicos',
      'Batidos y zumos',
      'Café y refrescos',
    ]);
    expect(component.categoryCards()).toHaveLength(6);
    expect(component.categoryCards()[component.initialCategoryIndex()].title).toBe('Platos típicos');
  });

  it('groups the menu into six categories with 79 items', () => {
    const cards = component.categoryCards();
    const total = cards.reduce(
      (count, card) => count + (card.originalData as CatalogCategory).items.length,
      0,
    );

    expect(cards).toHaveLength(6);
    expect(total).toBe(79);
  });

  it('splits Fanta and Aquarius into lemon and orange', () => {
    const drinks = component.categoryCards().find((card) => card.title === 'Café y refrescos');
    const items = (drinks?.originalData as CatalogCategory).items;
    const names = items.map((item) => item.name);

    expect(names).toContain('Fanta Limón');
    expect(names).toContain('Fanta Naranja');
    expect(names).toContain('Aquarius Limón');
    expect(names).toContain('Aquarius Naranja');
    expect(items.filter((item) => item.name.startsWith('Fanta')).every((item) => item.price === 2.5)).toBe(true);
    expect(items.filter((item) => item.name.startsWith('Aquarius')).every((item) => item.price === 2.5)).toBe(true);
  });

  it('prices the three Postobón drinks at three euros', () => {
    const drinks = component.categoryCards().find((card) => card.title === 'Café y refrescos');
    const items = (drinks?.originalData as CatalogCategory).items;
    const postobon = items.filter((item) => item.name.startsWith('Postobón'));

    expect(postobon.map((item) => item.name)).toEqual([
      'Postobón Manzana',
      'Postobón Uva',
      'Postobón Colombiana',
    ]);
    expect(postobon.every((item) => item.price === 3)).toBe(true);
  });

  it('lists every item of a category in one vertical flow', () => {
    const items = Array.from({ length: 18 }, (_, index) => ({
      id: `item-${index}`,
      name: `Item ${index}`,
      price: 1 + index,
      description: 'Test item',
      image: 'images/catalog-1.svg',
    }));

    component.activeCategory.set({
      id: 'test-category',
      name: 'Test',
      subtitle: 'Test',
      icon: 'inventory_2',
      image: 'images/catalog-1.svg',
      items,
    });
    component.viewState.set('items');

    expect(component.itemCards().length).toBe(18);
    expect(component.itemCards()[17].title).toBe('Item 17');
  });

  it('returns to the cover from the categories view', () => {
    component.enterCatalog();
    expect(component.appMode()).toBe('catalog');

    component.onBack();

    expect(component.appMode()).toBe('intro');
    expect(component.viewState()).toBe('categories');
  });

  it('keeps the cart while the visitor is ordering by phone', () => {
    cart.addItem(
      { id: 'A', name: 'Item A', price: 10, description: 'd', image: 'images/catalog-1.svg' },
      2,
    );

    expect(cart.items().length).toBe(1);
    expect(cart.totalPrice()).toBe(20);
  });
});
