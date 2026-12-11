import { FieldHasValuePipe } from './field-has-value.pipe';
import { FormGroup, FormControl } from '@angular/forms';

describe('FieldHasValuePipe', () => {
  let pipe: FieldHasValuePipe;

  beforeEach(() => {
    pipe = new FieldHasValuePipe();
  });


  it('should return true when control exists and has a non-empty value', () => {
    const form = new FormGroup({
      name: new FormControl('Company A')
    });

    expect(pipe.transform(form.get('name').value)).toBe(true);
  });

  it('should return false when control exists but value is null', () => {
    const form = new FormGroup({
      name: new FormControl(null)
    });

    expect(pipe.transform(form.get('name').value)).toBe(false);
  });

});
