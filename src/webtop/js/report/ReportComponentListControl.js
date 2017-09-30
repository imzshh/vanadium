/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import GroupControl from './GroupControl';
import uuid from 'node-uuid';
import FontAwesome from 'FontAwesome';
import SelectPointsModal from '../components/SelectPointsModal';

class ReportComponentListControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionSelectModalVisible: false,
            componentType: null,
        }
    }

    render(){
        const {lang,partId} = this.props;
        const {dimensionSelectModalVisible} = this.state;

        const { from } = apiUtility.getParams() || {};

        if(from == "protal"){
            return (
                <div>
                    <GroupControl title={lang.basic}>
                        <ul className="v-tool-list v-tool-margin v-tools-padding">
                            <li onDragEnd={() => {this.handleSetReportBox('text')}} draggable={true}>
                                <FontAwesome type="file-text-o"/><span>{lang.text}</span>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('image')}} draggable={true}>
                                <FontAwesome type="picture-o"/><span>{lang.image}</span>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('line')}} draggable={true}>
                                <FontAwesome type="minus"/><span>{lang.straightLine}</span>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('pagination')}} draggable={true}>
                                <FontAwesome type="paperclip"/><span>{lang.pagination}</span>
                            </li>
                        </ul>
                    </GroupControl>
                    <GroupControl title={lang.quality}>
                        <ul className="v-tool-list v-tool-margin v-tools-padding">
                            <li onDragEnd={() => {this.handleSetReportBox('tidyDimensionChart')}} draggable={true}>
                                <FontAwesome type="square-o"/><span>{`${lang.dimensionInfoBox}(${lang.simplification})`}</span>
                                <div className="v-add-multiple-btn" onClick={this.handleAddMultipleTidyDimensions.bind(this)}>
                                    <FontAwesome type="plus"/>
                                </div>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('boxPlotChart')}} draggable={true}>
                                <FontAwesome type="square-o"/><span>{lang.boxPlot}</span>
                                <div className="v-add-multiple-btn" onClick={this.handleAddMultipleBoxPlots.bind(this)}>
                                    <FontAwesome type="plus"/>
                                </div>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('partSizeQualificationRate')}} draggable={true}>
                                <FontAwesome type="line-chart"/><span>{lang.partSizeQualificationRateChart}</span>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('dimensionAttribute')}} draggable={true}>
                                <FontAwesome type="info"/><span>{lang.sampleInfo}</span>
                            </li>
                            <li onDragEnd={() => {this.handleSetReportBox('FMOutOfToleranceDistributionChart')}} draggable={true}>
                                <FontAwesome type="info"/><span>{lang.FMOutOfToleranceDistributionChart}</span>
                            </li>
                        </ul>
                    </GroupControl>
                    <SelectPointsModal visible={dimensionSelectModalVisible} multiple={true} partId={partId} expandAllTree={false}
                                    onCancel={this.handleHideSelectDimensionModal.bind(this)}
                                    onSelect={this.handleSureSelectedDimensionId.bind(this)}/>
                </div>
            )
        }

        return (
            <div>
                <GroupControl title={lang.basic}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li onDragEnd={() => {this.handleSetReportBox('text')}} draggable={true}>
                            <FontAwesome type="file-text-o"/><span>{lang.text}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('image')}} draggable={true}>
                            <FontAwesome type="picture-o"/><span>{lang.image}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('line')}} draggable={true}>
                            <FontAwesome type="minus"/><span>{lang.straightLine}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('pagination')}} draggable={true}>
                            <FontAwesome type="paperclip"/><span>{lang.pagination}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.quality}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li onDragEnd={() => {this.handleSetReportBox('tendencyChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.tendencyChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('histogramChart')}} draggable={true}>
                            <FontAwesome type="bar-chart"/><span>{lang.histogramChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('controlChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.controlChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('tidyDimensionChart')}} draggable={true}>
                            <FontAwesome type="square-o"/><span>{`${lang.dimensionInfoBox}(${lang.simplification})`}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleTidyDimensions.bind(this)}>
                                <FontAwesome type="plus"/>
                            </div>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('boxPlotChart')}} draggable={true}>
                            <FontAwesome type="square-o"/><span>{lang.boxPlot}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleBoxPlots.bind(this)}>
                                <FontAwesome type="plus"/>
                            </div>
                        </li>
                        {/* <li onDragEnd={() => {this.handleSetReportBox('dimensionChart')}} draggable={true}>
                            <FontAwesome type="square-o"/><span>{lang.dimensionInfoBox}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleDimensions.bind(this)}>
                                <FontAwesome type="plus"/>
                            </div>
                        </li> */}
                        <li onDragEnd={() => {this.handleSetReportBox('cpOrPpChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.cpCpkReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('sixSigmaChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.sixSigmaReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('ciiChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.ciiReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('paretoChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.paretoChart}</span>
                        </li>
                        {/* <li onDragEnd={() => {this.handleSetReportBox('skeletonChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.skeletonChart}</span>
                        </li> */}
                        <li onDragEnd={() => {this.handleSetReportBox('qualificationRateChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.qualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('partSizeQualificationRate')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.partSizeQualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('productQualityReport')}} draggable={true}>
                            <FontAwesome type="table"/><span>{lang.dimensionQualityDataGrid}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('dimensionAttribute')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.sampleInfo}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('measuredValueInfo')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.measuringValueInfo}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('FMOutOfToleranceDistributionChart')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.FMOutOfToleranceDistributionChart}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.threeDimensionalModel}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li onDragEnd={() => {this.handleSetReportBox('threeDimensionalDeviationVisualizationChart')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.vehicleModel}</span>
                        </li>
                    </ul>
                </GroupControl>
                <SelectPointsModal visible={dimensionSelectModalVisible} expandAllTree={false} multiple={true} partId={partId}
                                   onCancel={this.handleHideSelectDimensionModal.bind(this)}
                                   onSelect={this.handleSureSelectedDimensionId.bind(this)}/>
            </div>
        )
    }

    handleSetReportBox(type){
        const {onSelect,lang} = this.props;
        if(type){
            const componentAttributes = getFormConfig(lang,type);
            let attributes = [];
            componentAttributes && componentAttributes.forEach(item => {
                const {value,name,valueSource,sourceFieldName,controlProps} = item;
                if(sourceFieldName){
                    attributes.push({name,valueSource,sourceFieldName,controlProps});
                }else{
                    attributes.push({value,name,valueSource,controlProps});
                }
            });
            onSelect && onSelect({
                type: type,
                id: uuid.v1(),
                attributes: attributes
            });
        }
    }

    handleHideSelectDimensionModal(){
        this.setState({
            dimensionSelectModalVisible: false
        });
    }

    handleAddMultipleTidyDimensions(){
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'tidyDimensionChart'
        });
    }

    handleAddMultipleBoxPlots(){
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'boxPlotChart'
        });
    }

    handleAddMultipleDimensions(){
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'dimensionChart'
        });
    }

    handleSureSelectedDimensionId(keys,rows){
        this.setState({
            dimensionSelectModalVisible: false
        },() => {
            const {onCreateMultiple} = this.props;
            if(rows && rows.length){
                let top = 0,
                    left = 0;
                const components = [];
                rows.forEach(row => {
                    const component = this.createDimensionChart(row.code,top,left);
                    components.push(component);
                    top += 10;
                    left += 10;
                });
                onCreateMultiple && onCreateMultiple(components);
            }
        });
    }

    createDimensionChart(dimensionName,top,left){
        const {lang} = this.props;
        const {componentType} = this.state;
        const component = {
            type: componentType,
            id: uuid.v1(),
            attributes: []
        };
        if(componentType){
            let attributes = {};
            const componentAttributes = getFormConfig(lang,componentType);
            componentAttributes && componentAttributes.forEach(item => {
                const {value,name,valueSource,sourceFieldName,controlProps} = item;
                if(sourceFieldName){
                    attributes[name] = {name,valueSource,sourceFieldName,controlProps};
                }else{
                    if(name == 'top'){
                        attributes[name] = {value: top || value,name,valueSource,controlProps};
                    }else if(name == 'left'){
                        attributes[name] = {value: left || value,name,valueSource,controlProps};
                    }else if(name == 'dimensionName'){
                        attributes[name] = {value: dimensionName,name,valueSource,controlProps};
                    }else {
                        attributes[name] = {value,name,valueSource,controlProps};
                    }
                }
            });
            component.attributes = attributes;
        }
        return component;
    }
}

export default reduxUtility.connectComponent({
    component: ReportComponentListControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});