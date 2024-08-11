/**
 * Created by benyue.liu on 2017/5/17.
 */
import React, { Component } from 'react';

class DefaultContentPromptControl extends Component {
    render() {
        const { isShow, title, subTitle, isOpacity, style } = this.props;
        if (!isShow) {
            return null;
        }
        let subContent = '';
        if (subTitle) {
            subContent = `( ${subTitle} )`;
        }
        let promptClassName = 'v-prompt';
        if (isOpacity) {
            promptClassName = 'v-prompt v-transparent';
        }
        return (
            <div className="v-prompt-wrapper" style={style}>
                <div className={promptClassName}>
                    <div className="v-prompt-content">
                        <div className="v-overflow-hidden v-display-inline-block">
                            <span>{title}</span>
                            <br />
                            <span>{subContent}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

module.exports = DefaultContentPromptControl;
