import { PaxPageSelectedPipe } from './pax-page-selected.pipe';

describe('PaxPageSelectedPipe', () => {
  it('create an instance', () => {
    const pipe = new PaxPageSelectedPipe();
    expect(pipe).toBeTruthy();
  });

  it('should return true if page name is part of the url', () => {
    const pipe = new PaxPageSelectedPipe();

    const result = pipe.transform('overview', '/pax/overview');

    expect(result).toBe(true);
  });


  it('should return false if page name is part of the url', () => {
    const pipe = new PaxPageSelectedPipe();

    const result = pipe.transform('overview', '/pax/configuration');

    expect(result).toBe(false);
  });
});
