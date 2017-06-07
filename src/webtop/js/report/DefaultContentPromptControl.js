/**
 * Created by benyue.liu on 2017/5/17.
 */
import React, {Component} from 'react';

class DefaultContentPromptControl extends Component {

    render(){
        const {isShow,title,subTitle,isOpacity} = this.props;
        if(!isShow){
            return null;
        }
        let subContent = '';
        if(subTitle){
            subContent = `( ${subTitle} )`;
        }
        let promptClassName = 'v-report-prompt';
        if(isOpacity){
            promptClassName = 'v-report-prompt v-transparent';
        }
        return (
            <div className={promptClassName}>
                <div className="v-prompt-content">
                    <span>{title}</span><br/>
                    <span>{subContent}</span>
                </div>
            </div>
        )
    }
}

module.exports = DefaultContentPromptControl;