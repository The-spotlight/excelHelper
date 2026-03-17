import { describe, it, expect } from 'vitest';
import { excelFunctions, categories } from './functions';
import type { ExcelFunction, FunctionCategory } from '../types';

describe('functions data validation', () => {
  describe('excelFunctions', () => {
    it('should be an array with at least 1 function', () => {
      expect(Array.isArray(excelFunctions)).toBe(true);
      expect(excelFunctions.length).toBeGreaterThan(0);
    });

    it('should have unique ids for all functions', () => {
      const ids = excelFunctions.map(f => f.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique names for all functions', () => {
      const names = excelFunctions.map(f => f.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(names.length);
    });

    it.each(excelFunctions)('should have required fields for $name', (func: ExcelFunction) => {
      expect(func.id).toBeTypeOf('string');
      expect(func.id).not.toBe('');
      expect(func.name).toBeTypeOf('string');
      expect(func.name).not.toBe('');
      expect(func.category).toBeTypeOf('string');
      expect(func.category).not.toBe('');
      expect(func.description).toBeTypeOf('string');
      expect(func.description).not.toBe('');
      expect(func.syntax).toBeTypeOf('string');
      expect(func.syntax).not.toBe('');
      expect(Array.isArray(func.parameters)).toBe(true);
      expect(func.parameters.length).toBeGreaterThan(0);
      expect(Array.isArray(func.examples)).toBe(true);
      expect(func.examples.length).toBeGreaterThan(0);
    });

    it.each(excelFunctions)('should have valid parameters for $name', (func: ExcelFunction) => {
      func.parameters.forEach(param => {
        expect(param.name).toBeTypeOf('string');
        expect(param.name).not.toBe('');
        expect(param.type).toBeTypeOf('string');
        expect(param.type).not.toBe('');
        expect(typeof param.required).toBe('boolean');
        expect(param.description).toBeTypeOf('string');
        expect(param.description).not.toBe('');
      });
    });

    it.each(excelFunctions)('should have valid examples for $name', (func: ExcelFunction) => {
      func.examples.forEach(example => {
        expect(example.description).toBeTypeOf('string');
        expect(example.description).not.toBe('');
        expect(example.formula).toBeTypeOf('string');
        expect(example.formula).not.toBe('');
        expect(['string', 'number']).toContain(typeof example.result);
        expect(example.explanation).toBeTypeOf('string');
        expect(example.explanation).not.toBe('');
      });
    });

    it.each(excelFunctions)('should have valid tips array if present for $name', (func: ExcelFunction) => {
      if (func.tips) {
        expect(Array.isArray(func.tips)).toBe(true);
        func.tips.forEach(tip => {
          expect(tip).toBeTypeOf('string');
          expect(tip).not.toBe('');
        });
      }
    });

    it('should have functions matching valid categories', () => {
      const validCategoryIds = categories.map(c => c.id).filter(id => id !== 'all');
      excelFunctions.forEach(func => {
        expect(validCategoryIds).toContain(func.category);
      });
    });
  });

  describe('categories', () => {
    it('should be an array with at least 1 category', () => {
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
    });

    it('should have "all" as first category', () => {
      expect(categories[0].id).toBe('all');
      expect(categories[0].name).toBe('全部');
    });

    it('should have unique ids for all categories', () => {
      const ids = categories.map(c => c.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it.each(categories)('should have required fields for $name', (category: FunctionCategory) => {
      expect(category.id).toBeTypeOf('string');
      expect(category.id).not.toBe('');
      expect(category.name).toBeTypeOf('string');
      expect(category.name).not.toBe('');
      expect(category.icon).toBeTypeOf('string');
      expect(category.icon).not.toBe('');
      expect(category.color).toBeTypeOf('string');
      expect(category.color).not.toBe('');
    });
  });
});
