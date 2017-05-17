/**
 * Created by benyue.liu on 2017/5/17.
 */
import React, {Component, PropTypes} from 'react';

class DefaultContentPromptControl extends Component {

    render(){
        const {isShow,title} = this.props;
        if(!isShow){
            return null;
        }
        return (
            <div className='v-report-prompt'>
                <div className="v-prompt-content">
                    {title}
                </div>
            </div>
        )
    }
}

module.exports = DefaultContentPromptControl;