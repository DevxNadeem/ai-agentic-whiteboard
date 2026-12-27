import { NextRequest } from "next/server";
import { Type } from '@google/genai'; // kept only for your schema
import Groq from 'groq-sdk';

export async function POST(req: NextRequest) {

    try {
        const { userInput, type, systemPrompt } = await req.json();


        const groq = new Groq({
            apiKey: process.env['GROQ_API_KEY'],
        });

        const finalPrompt = ` ${systemPrompt} User Request : ${userInput}
    CANVAS GENERATION RULES:
Create a professional ${type}.
Every element must contain:
- unique id
- type
- x
- y
Add width and height whenever applicable.
Use appropriate:
- backgroundColor
- strokeColor
- strokeWidth
- fillStyle
- roughness
- opacity
- font settings
Use hex colors.
Avoid overlapping elements.
Keep enough spacing between elements.
Connections must reference valid element IDs.
Do not include markdown.
Use whole numbers only. Use at most 15 elements.
`


        const response = await groq.chat.completions.create({
            model: 'openai/gpt-oss-120b',
            messages: [{ role: 'user', content: finalPrompt }],
            response_format: {
                type: 'json_schema',
                json_schema: { name: 'diagram', strict: false, schema: toJsonSchema(responseschema) },
            },
            reasoning_effort: 'low',
            max_completion_tokens: 5000,
        });
        const text = response.choices[0]?.message?.content;
        console.log('finish:', response.choices[0]?.finish_reason, 'length:', text?.length);
        console.log(text?.slice(65400, 65900));
        const diagramResult = JSON.parse(text || '{}');
        return Response.json({
            success: true,
            diagramResult
        });
    } catch (err: any) {
        console.error('groq failed:', err?.name, err?.status, err?.message, err?.cause);
        return Response.json(
            { success: false, message: err?.message },
            { status: err?.status ?? 500 }
        );
    }



}

// Groq wants lowercase type names ("object"), while Type.OBJECT is "OBJECT"
const toJsonSchema = (schema: object): Record<string, unknown> =>
    JSON.parse(JSON.stringify(schema, (key, value) =>
        key === 'type' && typeof value === 'string' ? value.toLowerCase() : value
    ));

const responseschema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING
        },
        width: {
            type: Type.INTEGER
        },
        height: {
            type: Type.INTEGER
        },
        elements: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: {
                        type: Type.STRING
                    },
                    type: {
                        type: Type.STRING
                    },
                    x: {
                        type: Type.INTEGER
                    },
                    y: {
                        type: Type.INTEGER
                    },
                    width: {
                        type: Type.INTEGER
                    },
                    height: {
                        type: Type.INTEGER
                    },
                    text: {
                        type: Type.STRING
                    },
                    strokeColor: {
                        type: Type.STRING
                    },
                    fillStyle: {
                        type: Type.STRING
                    },
                    roughness: {
                        type: Type.INTEGER
                    },
                    fontSize: {
                        type: Type.INTEGER
                    },
                    fontFamily: {
                        type: Type.INTEGER
                    },
                    textAlign: {
                        type: Type.STRING
                    },
                    verticalAlign: {
                        type: Type.STRING
                    },
                    roundness: {
                        type: Type.INTEGER
                    }
                },
                required: [
                    "id",
                    "type",
                    "x",
                    "y"
                ]

            }

        },

        connections: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: {
                        type: Type.STRING
                    },
                    from: {
                        type: Type.STRING
                    },
                    to: {
                        type: Type.STRING
                    },
                    label: {
                        type: Type.STRING
                    },
                    strokeColor: {
                        type: Type.STRING
                    },
                    strokeWidth: {
                        type: Type.STRING
                    },
                    strokeStyle: {
                        type: Type.STRING
                    },
                    strokeArrowhead: {
                        type: Type.STRING
                    },
                    endArrowhead: {
                        type: Type.STRING
                    }
                },
                required: [
                    "id",
                    "from",
                    "to"
                ]
            }
        }

    },
    required: [
        "title",
        "elements",
        "connections"
    ]
}