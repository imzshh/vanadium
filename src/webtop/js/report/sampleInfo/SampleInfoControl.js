/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, { Component } from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import SampleInfoTable from './SampleInfoTable';
import { getSampleInfoConfig } from './SampleInfoControlConfig';

class SampleInfoControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            upLoadImageState: null,
        };
    }

    render() {
        const { selected, dataSource, pageSetting, componentState, isZoom, lang, dataSourceNames, isMoving } = this.props;
        const formConfig = getSampleInfoConfig(lang);
        const { total, pageNum } = pageSetting || {};
        const {
            top,
            left,
            width,
            imageData = '',
            DataSourceName,
            modelName,
            plantName,
            operator,
            client,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { imageData, modelName, plantName, total, pageNum, operator, client };
        const config = { borderColor, borderWidth, borderType };

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            params.DataSourceName = DataSourceName;
        }

        let tableData = null;
        let dataStatus = null;
        if (params.DataSourceName) {
            dataSource &&
                dataSource.forEach((item) => {
                    if (DataSourceName == item.name) {
                        dataStatus = item.status;
                        tableData = item.data || {};
                    }
                });
        }

        if (componentState == 'archived') {
            return (
                <SampleInfoTable
                    componentState={componentState}
                    params={params}
                    dataSource={tableData}
                    config={config}
                    selected={selected}
                    dataStatus={dataStatus}
                    onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                    onUpLoadImage={this.handleListenImageLoad.bind(this)}
                />
            );
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            height: width * (1 / 15.5),
            width,
        };

        let className = componentState != 'view' && 'v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }
        const zoomClassName = isZoom ? '' : 'v-hide-div';

        if (componentState == 'export') {
            return (
                <div style={defaultStyle}>
                    <SampleInfoTable
                        componentState={componentState}
                        params={params}
                        dataSource={tableData}
                        config={config}
                        selected={selected}
                        dataStatus={dataStatus}
                        onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                        onUpLoadImage={this.handleListenImageLoad.bind(this)}
                    />
                </div>
            );
        }

        return (
            <div style={defaultStyle} className={className}>
                <div
                    className="v-report-chart v-overflow-hidden"
                    onMouseDown={this.handleMoveDimensionAttribute.bind(this)}
                    onClick={this.handleSelectDimensionAttribute.bind(this)}
                >
                    <SampleInfoTable
                        componentState={componentState}
                        params={params}
                        dataSource={tableData}
                        config={config}
                        selected={selected}
                        dataStatus={dataStatus}
                        onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                        isMoving={isMoving}
                        onUpLoadImage={this.handleListenImageLoad.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-w-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomDimensionAttributeComponent(e, 'w', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-e-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomDimensionAttributeComponent(e, 'e', defaultStyle)}
                    ></div>
                </div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, selected, dataSource, lang, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            const { upLoadImageState } = this.state;
            return (
                selected != nextProps.selected ||
                dataSource != nextProps.dataSource ||
                lang != nextProps.lang ||
                upLoadImageState != nextState.upLoadImageState ||
                nextProps.isZoom ||
                nextProps.isMoving ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleListenAttributeTableLoaded() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenImageLoad(data) {
        const { onChange, component, index, componentState } = this.props;
        if (!componentState || componentState == 'edit') {
            this.setState({
                upLoadImageState: !this.state.upLoadImageState,
            });
        }
        const { attributes } = component || {};
        const { imgData } = data || {};
        let attributesJson = attributes && Object.assign({}, attributes);
        if (attributesJson.imageData) {
            attributesJson.imageData.value = imgData;
        }
        const currentComponent = Object.assign({}, component, { attributes: attributesJson });
        onChange && onChange(currentComponent, index);
    }

    handleMoveDimensionAttribute(e) {
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectDimensionAttribute(e) {
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomDimensionAttributeComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: SampleInfoControl,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
