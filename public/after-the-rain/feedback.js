// Modal dialogs make the rest of the document inert. Put a native link in
// their controls so feedback never closes the current view or commits edits.
export const feedbackTarget='href="https://after-the-rain-feedback.coatedcycle1.chatgpt.site/" target="_blank" rel="noopener noreferrer"'
export const feedbackButton=`<a class="feedbackButton" ${feedbackTarget} title="Send feedback (opens in a new tab)" aria-label="Send feedback (opens in a new tab)">Feedback</a>`
