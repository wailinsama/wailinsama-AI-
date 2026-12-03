                                                     
import {
  createStudyUi,
                      
                     
               
} from '../ui/app.js';
                                             

/** DSH 宿主需要提供的接入点 */
                                  
                          
                        
                  
                    
                                       
                    
                   
                        
                           
                                                                               
 

                                                 
                                           
                  
 

/**
 * DSH 适配层。
 * Cordis 插件入口拿到对话容器后调用 mount()，卸载时调用 unmount()。
 */
export function createDshAdapter()             {
  let mounted                 = null;

  return {
    id: 'dsh',
    capabilities: {
      messageIds: true,
      textRanges: true,
      inlineOverlay: true,
      globalStyles: true,
    },
    mount(context) {
      mounted?.destroy();
      mounted = createStudyUi({
        archive: context.archive,
        sessionId: context.sessionId,
        chat: context.chat,
        railHost: context.railHost,
        explain: context.explain,
      });
      return mounted;
    },
    unmount() {
      mounted?.destroy();
      mounted = null;
    },
  };
}
