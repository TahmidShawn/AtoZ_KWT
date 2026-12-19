import assert from "node:assert/strict";
import test from "node:test";

import {
    createCakeSchema,
    updateCakeSchema,
} from "../src/validations/cake.validation.js";

test("cake schemas accept large as a weight size", () => {
    assert.equal(createCakeSchema.shape.weightSize.parse("large"), "large");
    assert.equal(updateCakeSchema.shape.weightSize.parse("large"), "large");
});

test("cake schemas reject unsupported weight sizes", () => {
    assert.throws(() => createCakeSchema.shape.weightSize.parse("extra-large"));
    assert.throws(() =>
        updateCakeSchema.shape.weightSize.parse("extra-large"),
    );
});
