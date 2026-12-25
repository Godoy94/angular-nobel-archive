import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryStat } from '../../models/nobel.model';
import { CategoryChartComponent } from './category-chart';

describe('CategoryChartComponent', () => {
  let fixture: ComponentFixture<CategoryChartComponent>;
  let component: CategoryChartComponent;

  const stats: CategoryStat[] = [
    { code: 'phy', label: 'Física', count: 6, percentage: 50, color: '#2563eb' },
    { code: 'che', label: 'Química', count: 3, percentage: 25, color: '#0d9488' },
    { code: 'med', label: 'Medicina', count: 3, percentage: 25, color: '#dc2626' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryChartComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('stats', stats);
    fixture.componentRef.setInput('totalPrizes', 12);
    fixture.detectChanges();
  });

  it('renderiza SVG acessível com role="img", title e desc', () => {
    const el = fixture.nativeElement as HTMLElement;
    const svg = el.querySelector('svg[role="img"]');
    expect(svg).toBeTruthy();
    expect(svg?.querySelector('title')?.textContent).toContain('Gráfico de barras');
    expect(svg?.querySelector('desc')).toBeTruthy();
  });

  it('calcula larguras proporcionais das barras corretamente', () => {
    expect(component.barWidth(6)).toBe(210);
    expect(component.barWidth(3)).toBe(105);
    expect(component.barWidth(0)).toBe(0);
  });

  it('exibe rótulos e contagens das categorias', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('Física');
    expect(text).toContain('6 (50%)');
    expect(text).toContain('12 prêmios visíveis');
  });
});
