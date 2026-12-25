package com.nitrohealth

// JavaScript receives only the exception's text, so the message carries the code as a tag.
internal class NitroHealthException(
    val code: NitroHealthErrorCode,
    val detail: String,
    cause: Throwable? = null
) : Exception("[NitroHealth:${code.value}] $detail", cause)
