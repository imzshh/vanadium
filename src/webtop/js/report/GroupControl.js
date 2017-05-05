/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

class GroupControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            showContent: true
        };
    }

    render(){
        const {title,children,className,style} = this.props;
        const {showContent} = this.state;
        const classValue = className ? `v-report-setting ${className}` : "v-report-setting";
        return (
            <div className={classValue} style={style}>
                <div className="v-report-setting-title" onClick={this.handleShowOrHideContent.bind(this)}>
                    <span><Icon type={showContent ? 'caret-up' : 'caret-down'}/></span>
                    <label>{title}</label>
                </div>
                <div className={showContent ? "v-report-setting-content" : 'v-hide-div'}>
                    {children}
                </div>
            </div>
        )
    }

    handleShowOrHideContent(){
        const {showContent} = this.state;
        this.setState({
            showContent: !showContent
        });
    }
}

export default reduxUtility.connectComponent({
    component: GroupControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});