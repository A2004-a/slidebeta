import { z } from 'zod';

export const PROMPT_DEFINITIONS = [
  {
    name: 'improve_presentation',
    title: 'Improve Presentation',
    description: 'Analyze the current SlideBeta presentation and recommend structural, clarity, and visual hierarchy improvements.',
    argsSchema: {
      focus: z.string().optional().describe('Optional focus area such as storytelling, executive clarity, or visual layout')
    },
    buildMessages: ({ focus }, service) => {
      const info = service.getPresentationInfo();
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Analyze the active SlideBeta presentation "${info.name}" (${info.slideCount} slides, theme "${info.theme}").\n` +
              `1. Read presentation://current, presentation://current/outline, presentation://current/health, and run validate_presentation / get_deck_health.\n` +
              `2. Identify weaknesses in narrative flow, text density, slide layouts, typography contrast, and charts${focus ? ` with special focus on: ${focus}` : ''}.\n` +
              `3. Propose specific improvements and apply approved edits via SlideBeta MCP tools (batch_execute, update_slide, change_slide_layout, format_text, create_chart, update_transition), then save_presentation.`
          }
        }
      ];
    }
  },
  {
    name: 'create_academic_presentation',
    title: 'Create Academic Presentation',
    description: 'Create a research/academic presentation with logical sections, clear methodology, charts, references, and speaker notes.',
    argsSchema: {
      topic: z.string().min(1).describe('Research paper or seminar topic'),
      slideCount: z.string().optional().describe('Target number of slides (e.g. 12)')
    },
    buildMessages: ({ topic, slideCount = '12' }) => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Create an academic presentation about "${topic}" targeting approximately ${slideCount} slides using SlideBeta MCP tools:\n` +
            `1. Call create_presentation (name="${topic}", theme="paper" or "midnight").\n` +
            `2. Organize into logical sections via add_slide_section (Title & Abstract, Motivation, Methodology, Experimental Setup, Quantitative Results, Limitations & Conclusion).\n` +
            `3. Populate slides via batch_execute (create_slide, add_text_box, create_table, create_chart with trendline="linear" / numberFormat="sci" / yLog=true where appropriate).\n` +
            `4. Add crisp speaker notes per slide via update_slide and verify via get_deck_health + validate_presentation + save_presentation.`
        }
      }
    ]
  },
  {
    name: 'improve_slide_design',
    title: 'Improve Slide Design',
    description: 'Analyze a target slide and refine its layout geometry, alignment, spacing, and contrast.',
    argsSchema: {
      slideRef: z.string().default('0').describe('0-based slide index or slide_id')
    },
    buildMessages: ({ slideRef = '0' }) => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Inspect slide "${slideRef}" by calling get_slide and reading presentation://current/slides/${slideRef}.\n` +
            `Improve its visual hierarchy cleanly using align_objects, distribute_objects, move_object, resize_object, format_text, or apply_slide_layout without overlapping elements or leaving the 960x540 canvas.`
        }
      }
    ]
  },
  {
    name: 'generate_scientific_diagram',
    title: 'Generate Scientific Diagram',
    description: 'Create an editable multi-node block/process scientific diagram on a slide using shapes and aligned geometry.',
    argsSchema: {
      concept: z.string().min(1).describe('System, pipeline, or biological/physical process to illustrate'),
      slideRef: z.string().optional().describe('Target slide index or ID (defaults to creating a new slide)')
    },
    buildMessages: ({ concept, slideRef }) => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Design a crisp editable scientific block diagram for "${concept}" on ${slideRef != null ? ('slide "' + slideRef + '"') : 'a newly created slide (create_slide with layout="blank")'}.\n` +
            `Build individual labeled shapes with add_shape (rect/ellipse/card), align them cleanly with align_objects / distribute_objects, and include concise technical captions via add_text_box.`
        }
      }
    ]
  },
  {
    name: 'review_presentation',
    title: 'Review Presentation',
    description: 'Audit an entire presentation for formatting consistency, object bounds, content clarity, and speaker readiness.',
    argsSchema: {},
    buildMessages: (_args, service) => {
      const info = service.getPresentationInfo();
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Perform a comprehensive QA review of "${info.name}" (${info.slideCount} slides):\n` +
              `- Call inspect_presentation and validate_presentation.\n` +
              `- Read presentation://current/outline and presentation://current/notes.\n` +
              `- Report readability issues, missing notes, dense bullets, layout inconsistencies, and chart/table improvements before recommending final export_to_pptx / export_to_pdf.`
          }
        }
      ];
    }
  },
  {
    name: 'create_chart',
    title: 'Create Data Visualization Chart',
    description: 'Create an appropriate editable chart from provided numerical dataset and configure axes and formatting.',
    argsSchema: {
      datasetDescription: z.string().min(1).describe('CSV, JSON, or natural-language dataset values and title'),
      slideRef: z.string().optional().describe('0-based slide index or slide_id (defaults to 0)')
    },
    buildMessages: ({ datasetDescription, slideRef = '0' }) => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Parse this dataset and create an editable SlideBeta chart on slide "${slideRef}" via create_chart:\n${datasetDescription}\n` +
            `Choose the best chartType (bar, line, scatter, bubble, waterfall, combo, heatmap), configure numberFormat / trendline / yLog when helpful, verify via get_chart_data, and save_presentation.`
        }
      }
    ]
  },
  {
    name: 'prepare_presentation',
    title: 'Prepare Presentation for Delivery',
    description: 'Finalize speaker notes, transitions, validation, and export deliverables (.pptx/.pdf) prior to live presentation.',
    argsSchema: {},
    buildMessages: () => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Prepare the active presentation for executive delivery:\n` +
            `1. Read presentation://current/notes and fill missing speaker talking points via update_slide.\n` +
            `2. Apply a cohesive slide transition (add_transition applyToAll=true) and inspect animation timing (get_animation_sequence).\n` +
            `3. Run get_deck_health, validate_presentation, save_presentation, export_to_pptx, and export_to_pdf.`
        }
      }
    ]
  },
  {
    name: 'deck_from_outline',
    title: 'Build Deck from Outline (Batch)',
    description: 'Convert a markdown or bullet outline into a cohesive multi-slide SlideBeta deck using atomic batch_execute calls.',
    argsSchema: {
      outline: z.string().min(1).describe('Markdown headings (# Slide) and bullet points'),
      theme: z.string().optional().describe('Optional theme (white, ocean, paper, dusk, midnight, etc.)')
    },
    buildMessages: ({ outline, theme = 'white' }) => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Build a cohesive SlideBeta deck (theme="${theme}") from this outline using create_presentation and batch_execute so slide creation executes atomically:\n\n${outline}\n\nAfter building, run get_deck_health and save_presentation.`
        }
      }
    ]
  },
  {
    name: 'fix_deck_health',
    title: 'Fix Deck Health Warnings',
    description: 'Audit the active presentation health score and resolve empty slides, dense bullets, missing notes, and bounds warnings.',
    argsSchema: {},
    buildMessages: () => [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Call get_deck_health and read presentation://current/health. For each reported warning or error (missing titles, missing speaker notes, dense slides, out-of-bounds objects), apply targeted fixes using SlideBeta MCP tools (batch_execute, move_object, resize_object, update_slide, find_and_replace), then re-run get_deck_health to confirm an improved score and save_presentation.`
        }
      }
    ]
  }
];

export function registerAllPrompts(server, ctx) {
  const { service, gateway } = ctx;
  const names = [];
  for (const p of PROMPT_DEFINITIONS) {
    names.push(p.name);
    server.registerPrompt(
      p.name,
      {
        title: p.title,
        description: p.description,
        argsSchema: p.argsSchema
      },
      async (args = {}) => {
        gateway.audit({ event: 'prompt_get', prompt: p.name });
        return {
          description: p.description,
          messages: p.buildMessages(args, service)
        };
      }
    );
  }
  return names;
}
