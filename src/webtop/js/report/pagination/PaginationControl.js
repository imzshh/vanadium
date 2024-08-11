/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, { Component } from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import { getPaginationConfig } from './PaginationControlConfig';

class PaginationControl extends Component {
    render() {
        const { selected, pageSetting, componentState, lang, isZoom } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const formConfig = getPaginationConfig(lang);
        const {
            top,
            left,
            width = 50,
            fontSize,
            paginationType,
            horizontalAlignment,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            border: `${borderWidth}px ${borderType} ${borderColor}`,
        };
        const { pageNum = 1, total = 1 } = pageSetting || {};
        let paginationContent = pageNum;
        switch (paginationType) {
            case 'normal':
                paginationContent = pageNum;
                break;
            case 'normalFull':
                paginationContent = `${pageNum}/${total}`;
                break;
            case 'pageNumShort':
                paginationContent = lang.pageNumShort(pageNum);
                break;
            case 'pageNumFull':
                paginationContent = lang.pageNumFull(pageNum, total);
                break;
            case 'pageOf':
                paginationContent = `Page: ${pageNum} of ${total}`;
                break;
        }
        const textStyle = {
            textAlign: horizontalAlignment || 'left',
            fontSize: fontSize || 12,
        };
        let zoomClassName = 'v-hide-div';
        let paginationClassName = '';
        if (selected && (!componentState || componentState == 'edit')) {
            paginationClassName = 'v-primary-border v-cursor-move';
        }
        if (isZoom) {
            zoomClassName = '';
        }
        return (
            <div
                style={defaultStyle}
                className={paginationClassName}
                onMouseDown={this.handleMovePagination.bind(this)}
                onClick={this.handleSelectPagination.bind(this)}
            >
                <div className="v-pagination-wrapper" style={textStyle}>
                    {paginationContent}
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPaginationComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPaginationComponent(e, 'e', defaultStyle)}></div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { onComponentLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            onComponentLoaded && onComponentLoaded();
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, selected, lang, pageSetting, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                nextProps.isMoving ||
                nextProps.isZoom ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(component.attributes, nextProps.component.attributes)
            );
        } else {
            return true;
        }
    }

    handleMovePagination(e) {
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectPagination(e) {
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomPaginationComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: PaginationControl,
    stateProps: ['lang'],
    actionProps: [],
});
