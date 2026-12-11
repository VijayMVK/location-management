import { PaxWeekNumberFormatPipe } from './pax-week-format.pipe';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';
import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';

jest.mock('@angular/common', () => ({
  DatePipe: jest.fn().mockImplementation(() => ({
    transform: jest.fn((date: Date) => `Mocked Date Format: ${date.toISOString()}`),
  })),
}));

describe('PaxWeekNumberFormatPipe', () => {
  let pipe: PaxWeekNumberFormatPipe;
  let mockPaxOverviewParamsService: jest.Mocked<PaxOverviewParamsService>;
  let mockDatePipe: jest.Mocked<DatePipe>;

  beforeEach(() => {
    // Create a mock instance of DatePipe
    mockDatePipe = new DatePipe('en-US') as jest.Mocked<DatePipe>;

    // Create a mock instance of PaxOverviewParamsService
    mockPaxOverviewParamsService = {
        getWeekNumberFormat: jest.fn(), // Mock the method you need
    } as unknown as jest.Mocked<PaxOverviewParamsService>;

    TestBed.configureTestingModule({
      providers: [
        PaxWeekNumberFormatPipe,
        {provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService},
        {provide: DatePipe, useValue: mockDatePipe}
      ]
    }).compileComponents();

    pipe = TestBed.inject(PaxWeekNumberFormatPipe);
  });

  it('should return an empty string if the date is not provided', () => {
    const result = pipe.transform(null);

    expect(result).toBe('');
  });

  it('should return the formatted week number when date is provided', () => {
    const mockDate = new Date('2024-11-22');
    const mockFormattedWeekNumber = 'Mocked Week Format: Week 47';

    // Mocking the service method to return the desired formatted week number
    mockPaxOverviewParamsService.getWeekNumberFormat.mockReturnValue(mockFormattedWeekNumber);

    const result = pipe.transform(mockDate);

    expect(result).toBe(mockFormattedWeekNumber);
    expect(mockPaxOverviewParamsService.getWeekNumberFormat).toHaveBeenCalledWith(mockDate);
  });

  it('should return an empty string when date is provided but the service returns an empty string', () => {
    const mockDate = new Date('2024-11-22');
    
    // Mocking the service method to return an empty string
    mockPaxOverviewParamsService.getWeekNumberFormat.mockReturnValue('');

    const result = pipe.transform(mockDate);

    expect(result).toBe('');
    expect(mockPaxOverviewParamsService.getWeekNumberFormat).toHaveBeenCalledWith(mockDate);
  });
});
