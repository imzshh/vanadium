/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Select,Icon,Modal,Table} from 'antd';

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div className="v-make-report-tool">
                <div className="v-make-report-tool-title">
                    {lang.chart}
                </div>
                <ul className="v-tool-list">
                    <li onClick={() => {this.handleSetReportBox({type: 'bar'})}}>
                        <Icon type="bar-chart"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'dot'})}}>
                        <Icon type="dot-chart"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'line'})}}>
                        <Icon type="line-chart"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'picture'})}}>
                        <Icon type="picture"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'save'})}}>
                        <Icon type="save"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'export'})}}>
                        <Icon type="export"/>
                    </li>
                    <li onClick={() => {this.handleSetReportBox({type: 'printer'})}}>
                        <Icon type="printer"/>
                    </li>
                </ul>
            </div>
        )
    }

    handleSetReportBox(data){
        const {onSet} = this.props;
        onSet && onSet(data);
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportToolBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});