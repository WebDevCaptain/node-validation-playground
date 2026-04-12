import { z } from 'zod';

/**
 * 💡 THE PROBLEM: RECURSIVE TYPES
 * How do you define a schema that contains itself?
 * A "Category" has a name AND a list of "Sub-categories" (which are also Categories).
 * 
 * In standard TypeScript/Zod, this would cause a "Circular Reference" error.
 */

// 1. Define the BASE structure
// We use z.lazy() to "wrap" the schema, telling Zod to wait until it's needed
// before trying to resolve its own definition.
const CategorySchema: z.ZodType<any> = z.lazy(() => 
  z.object({
    name: z.string().min(1),
    subcategories: z.array(CategorySchema).default([]), // <--- It refers to ITSELF!
  })
);

// 2. Extract the Recursive Type
// Because of the recursion, we manually define the interface for full type safety
interface Category {
  name: string;
  subcategories: Category[];
}

// And then "re-cast" the Zod schema to use our interface
const TypedCategorySchema: z.ZodType<Category> = CategorySchema;

/**
 * 3. The "Infinite Nesting" Business Logic
 */
function countTotalCategories(cat: Category): number {
  let count = 1;
  for (const sub of cat.subcategories) {
    count += countTotalCategories(sub);
  }
  return count;
}

// --- RUNNING THE EXPERIMENT ---

function run() {
  console.log('--- Valid Recursive Nesting ---');
  
  const validData = {
    name: 'Electronics',
    subcategories: [
      {
        name: 'Computers',
        subcategories: [
          { name: 'Laptops', subcategories: [] },
          { name: 'Desktops', subcategories: [] },
        ],
      },
      {
        name: 'Cameras',
        subcategories: [{ name: 'DSLR', subcategories: [] }],
      },
    ],
  };

  try {
    const category = TypedCategorySchema.parse(validData);
    console.log(`✅ Valid: "${category.name}" has ${countTotalCategories(category)} total categories.`);
  } catch (err) {
    console.error('❌ Unexpected failure during validation');
  }

  console.log('\n--- Invalid Nesting (Empty Name deep inside) ---');
  
  const invalidData = {
    name: 'Root',
    subcategories: [
      {
        name: 'Valid Sub',
        subcategories: [
          { name: '', subcategories: [] }, // <--- Error here!
        ],
      },
    ],
  };

  try {
    TypedCategorySchema.parse(invalidData);
  } catch (err: any) {
    console.error('❌ Validation Failed at path:', err.issues[0].path.join('.'));
    console.error('   Message:', err.issues[0].message);
  }
}

run();
