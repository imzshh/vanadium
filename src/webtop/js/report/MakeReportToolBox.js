/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import GroupControl from './GroupControl';
import {Icon} from 'antd';
import uuid from 'node-uuid';

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;

        return (
            <div className="v-report-tool-content">
                <GroupControl title={lang.basic}>
                    <ul className="v-tool-list v-tool-margin">
                        <li onDragEnd={() => {this.handleSetReportBox('text')}} draggable={true}>
                            <Icon type="file-text"/><span>{lang.text}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('image')}} draggable={true}>
                            <Icon type="picture"/><span>{lang.image}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('line')}} draggable={true}>
                            <Icon type="minus"/><span>{lang.straightLine}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.quality}>
                    <ul className="v-tool-list v-tool-margin">
                        <li onDragEnd={() => {this.handleSetReportBox('tendencyChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.tendencyChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('histogramChart')}} draggable={true}>
                            <Icon type="bar-chart"/><span>{lang.histogramChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('controlChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.controlChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('dimensionChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.dimensionChartNav}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('cpOrPpChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.cpCpkReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('sixSigmaChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.sixSigmaReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('ciiChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.ciiReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('paretoChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.paretoChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('qualificationRateChart')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.qualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('partSizeQualificationRate')}} draggable={true}>
                            <Icon type="line-chart"/><span>{lang.partSizeQualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('productQualityReport')}} draggable={true}>
                            <Icon type="table"/><span>{lang.productQualityReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('dimensionAttribute')}} draggable={true}>
                            <Icon type="info"/><span>{lang.sampleInfo}</span>
                        </li>
                    </ul>
                </GroupControl>
                {/*<GroupControl title={lang.table}>*/}
                    {/*<ul className="v-tool-list v-tool-margin">*/}
                        {/*<li onDragEnd={() => {this.handleSetReportBox('productQualityReport')}} draggable={true}>*/}
                            {/*<Icon type="table"/><span>{lang.productQualityReport}</span>*/}
                        {/*</li>*/}
                    {/*</ul>*/}
                {/*</GroupControl>*/}
                <GroupControl title={lang.attribute}>
                    <ul className="v-tool-list v-tool-margin">
                        {/*<li onDragEnd={() => {this.handleSetReportBox('node')}} draggable={true}>*/}
                            {/*<Icon type="credit-card"/><span>{lang.node}</span>*/}
                        {/*</li>*/}
                        <li onDragEnd={() => {this.handleSetReportBox('attribute')}} draggable={true}>
                            <Icon type="info"/><span>{lang.attribute}</span>
                        </li>
                    </ul>
                </GroupControl>
            </div>
        )
    }

    handleSetReportBox(type){
        const {onSet,lang} = this.props;
        if(type){
            const componentAttributes = getFormConfig(lang,type);
            let attributes = [];
            componentAttributes && componentAttributes.forEach(item => {
                const {value,name,valueSource,sourceFieldName} = item;
                if(sourceFieldName){
                    attributes.push({name,valueSource,sourceFieldName});
                }else{
                    attributes.push({value,name,valueSource});
                }
            });
            onSet && onSet({
                type: type,
                id: uuid.v1(),
                attributes: attributes
            });
        }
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