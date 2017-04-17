/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;
        const histogramComponents = {
            type: 'histogram',
            style: {
                width: 600,
                height: 200
            },
            config: {
                timeFrom: '',
                timeTo: '',
                codes: '',
                limit: 50,
                chartType: 'bar'
            }
        };
        return (
            <div className="v-make-report-tool">
                <div className="v-make-report-tool-title">
                    {lang.chart}
                </div>
                <ul className="v-tool-list">
                    <li onDragEnd={() => {this.handleSetReportBox(histogramComponents)}} draggable={true}>
                        <Icon type="bar-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'dot'})}} draggable={true}>
                        <Icon type="dot-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'line'})}} draggable={true}>
                        <Icon type="line-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'picture'})}} draggable={true}>
                        <Icon type="picture"/>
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