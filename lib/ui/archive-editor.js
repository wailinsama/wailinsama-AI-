                                                     

                                  
                
                  
                 
 

/** 档案编辑弹层：标题、内容、标签 */
export class ArchiveEditor {
  #el                     = null;
  #onKey = (event               )       => {
    if (event.key === 'Escape') this.close();
  };

  open(entry              , onSave                                                  )       {
    this.close();

    const el = document.createElement('div');
    el.className = 'qa-editor-mask';
    el.innerHTML = `
      <div class="qa-editor" role="dialog" aria-label="编辑档案">
        <div class="qa-editor__head"><strong>编辑档案</strong></div>
        <label class="qa-editor__field">
          <span>标题</span>
          <input class="qa-editor__title" type="text" maxlength="120" />
        </label>
        <label class="qa-editor__field">
          <span>内容</span>
          <textarea class="qa-editor__content" rows="7"></textarea>
        </label>
        <label class="qa-editor__field">
          <span>标签（逗号或空格分隔）</span>
          <input class="qa-editor__tags" type="text" placeholder="例如：缓存, Redis" />
        </label>
        <div class="qa-editor__foot">
          <button class="qa-editor__cancel" type="button">取消</button>
          <button class="qa-editor__save" type="button">保存</button>
        </div>
      </div>
    `;

    const titleInput = el.querySelector                  ('.qa-editor__title') ;
    const contentInput = el.querySelector                     ('.qa-editor__content') ;
    const tagsInput = el.querySelector                  ('.qa-editor__tags') ;
    titleInput.value = entry.title;
    contentInput.value = entry.content;
    tagsInput.value = entry.tags.join(', ');

    el.querySelector('.qa-editor__cancel')?.addEventListener('click', () => this.close());
    el.addEventListener('click', (event) => {
      if (event.target === el) this.close();
    });
    document.addEventListener('keydown', this.#onKey);

    el.querySelector('.qa-editor__save')?.addEventListener('click', async () => {
      const saveBtn = el.querySelector                   ('.qa-editor__save');
      const tags = tagsInput.value
        .split(/[,，\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean);
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = '保存中…';
      }
      try {
        await onSave({ title: titleInput.value, content: contentInput.value, tags });
        this.close();
      } catch (error) {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = '保存';
        }
        window.alert((error         )?.message ?? '保存失败');
      }
    });

    document.body.appendChild(el);
    this.#el = el;
    titleInput.focus();
  }

  close()       {
    document.removeEventListener('keydown', this.#onKey);
    this.#el?.remove();
    this.#el = null;
  }
}
