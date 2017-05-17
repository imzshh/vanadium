/**
 * Created by benyue.liu on 2017/5/17.
 */
import React, {Component, PropTypes} from 'react';

class DefaultContentPromptControl extends Component {

    render(){
        const {isShow,title,subTitle} = this.props;
        if(!isShow){
            return null;
        }
        let subContent = '';
        if(subTitle){
            subContent = `( ${subTitle} )`;
        }
        return (
            <div className='v-report-prompt'>
                <div className="v-prompt-content">
                    <span>{title}</span><br/>
                    <span>{subContent}</span>
                </div>
            </div>
        )
    }
}

module.exports = DefaultContentPromptControl;