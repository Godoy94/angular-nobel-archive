import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LaureateEntry } from '../../models/nobel.model';
import { LaureateModalComponent } from './laureate-modal';

describe('LaureateModalComponent', () => {
  let fixture: ComponentFixture<LaureateModalComponent>;
  let component: LaureateModalComponent;

  const laureate: LaureateEntry = {
    uid: '2023-lit-1030',
    id: '1030',
    name: 'Jon Fosse',
    fullName: 'Jon Olav Fosse',
    isOrganization: false,
    portion: '1',
    motivation: 'for his innovative plays and prose',
    awardYear: '2023',
    dateAwarded: '2023-10-05',
    categoryCode: 'lit',
    categoryLabel: 'Literatura',
    prizeAmount: 11000000,
    prizeAmountAdjusted: 11000000,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LaureateModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LaureateModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('laureate', laureate);
    fixture.detectChanges();
  });

  it('exibe nome completo, categoria, ano e motivação no modal', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    expect(el.textContent).toContain('Jon Olav Fosse');
    expect(el.textContent).toContain('Literatura');
    expect(el.textContent).toContain('for his innovative plays and prose');
  });

  it('emite toggleSave ao clicar no botão de salvar', () => {
    let savedUid = '';
    component.toggleSave.subscribe((entry) => (savedUid = entry.uid));
    const btn = fixture.nativeElement.querySelector('.btn-save') as HTMLButtonElement;
    btn.click();
    expect(savedUid).toBe('2023-lit-1030');
  });

  it('emite closeModal ao clicar no botão fechar', () => {
    let closed = false;
    component.closeModal.subscribe(() => (closed = true));
    const closeBtn = fixture.nativeElement.querySelector('.btn-close') as HTMLButtonElement;
    closeBtn.click();
    expect(closed).toBe(true);
  });
});
