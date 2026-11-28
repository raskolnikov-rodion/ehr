import '@angular/compiler';
import '@analogjs/vitest-angular/setup-snapshots';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { expect } from 'vitest';
import type {} from 'vitest-axe/extend-expect';
import * as axeMatchers from 'vitest-axe/matchers';

setupTestBed({ zoneless: false });

expect.extend(axeMatchers);
