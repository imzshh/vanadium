/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import MastPageCanvasControl from './MastPageCanvasControl';
import componentIndex from './reportComponentsIndex';

class ReportTemplateCanvasControl extends Component {
    render() {
        const {
            pageComponents,
            isPaging,
            state,
            reportAttributes,
            selectedKey,
            pageAttributes,
            params,
            isUpdate,
            isUpdateDataSources,
            dataSource,
            pageSetting,
            isMoving,
            mastPages,
            selectedComponents,
            children,
            dataSourceNames,
        } = this.props;
        const pageItems = [];
        const { value } = (pageAttributes && pageAttributes.master) || {};
        let mastPageAttributes = {};
        let mastPageComponents = [];
        let isBindMastPage = false;
        mastPages &&
            mastPages.forEach((mastPage) => {
                if (value == mastPage.id) {
                    isBindMastPage = true;
                    mastPageAttributes = mastPage.attributes;
                    mastPageComponents = mastPage.components;
                }
            });
        pageComponents &&
            pageComponents.forEach((item, index) => {
                const { type } = item || {};
                let ComponentType = componentIndex[type];
                let isMovingComponent = false;
                let isZoomComponent = false;
                let isUpdateComponent = false;
                let selected = false;
                if (!ComponentType) {
                    return null;
                }
                if ((!state || state == 'edit') && selectedKey === '_' + item.id) {
                    selected = true;
                    isZoomComponent = true;
                }
                if ((!state || state == 'edit') && selectedComponents) {
                    selected = selectedComponents.find((component) => component.id == item.id && component.index == index);
                }
                isUpdateComponent = isUpdateDataSources;
                if (selected) {
                    isMovingComponent = isMoving;
                    isUpdateComponent = isUpdate;
                }

                pageItems.push(
                    <ComponentType
                        component={item}
                        key={item.id}
                        componentState={state}
                        index={index}
                        dataSource={dataSource}
                        params={params}
                        dataSourceNames={dataSourceNames}
                        reportAttributes={reportAttributes}
                        pageAttributes={pageAttributes}
                        pageSetting={pageSetting}
                        selected={selected}
                        isMoving={isMoving}
                        isZoom={isZoomComponent}
                        isUpdate={isUpdateComponent}
                        onInputFocus={this.handleListenInputFocus.bind(this)}
                        onInputBlur={this.handleListenInputBlur.bind(this)}
                        onChange={this.handleListenAttributeChange.bind(this)}
                        onMove={this.handleSureMoveComponent.bind(this)}
                        onSelect={this.handleSureSelectComponent.bind(this)}
                        onZoom={this.handleListenZoomComponent.bind(this)}
                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                        onComponentLoaded={() => this.handleListenComponentLoadingCount(type)}
                    />,
                );
            });

        if (state == 'archived') {
            return (
                <div>
                    {isBindMastPage ? (
                        <MastPageCanvasControl
                            pageComponents={mastPageComponents}
                            pageAttributes={mastPageAttributes}
                            reportAttributes={reportAttributes}
                            state={state}
                            params={params}
                            dataSource={dataSource}
                            pageSetting={pageSetting}
                            dataSourceNames={dataSourceNames}
                            onComponentData={this.handleListenMastComponentDataRequest.bind(this)}
                            onPageLoaded={() => this.handleListenMasterLoaded('mast')}
                        />
                    ) : (
                        ''
                    )}
                    {pageItems}
                </div>
            );
        }

        let className = 'v-canvas-normal';
        if (!state || state === 'edit') {
            className += ' v-canvas-with-dot-bg';
        }
        if (state == 'export') {
            className = 'v-canvas-component-container';
        }
        if (isPaging) {
            className += ' v-paging-tag';
        }
        const componentData = {
            params,
            reportAttributes,
            pageAttributes,
            componentState: state,
            component: {
                attributes: pageAttributes,
            },
        };
        const {
            borderWidth = 0,
            borderColor,
            borderType = 'solid',
            marginTop = 0,
            marginRight = 0,
            marginBottom = 0,
            marginLeft = 0,
        } = objectUtility.integratedReportComponentData(componentData);
        const canvasStyle = {
            padding: `${marginTop}px ${marginRight}px ${marginBottom}px ${marginLeft}px`,
        };
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }
        return (
            <div className={`v-report-canvas-wrapper ${className}`} style={isBindMastPage ? null : canvasStyle}>
                {isBindMastPage ? (
                    <MastPageCanvasControl
                        pageComponents={mastPageComponents}
                        pageAttributes={mastPageAttributes}
                        reportAttributes={reportAttributes}
                        state={state}
                        params={params}
                        dataSource={dataSource}
                        pageSetting={pageSetting}
                        dataSourceNames={dataSourceNames}
                        onComponentData={this.handleListenMastComponentDataRequest.bind(this)}
                        onPageLoaded={() => this.handleListenMasterLoaded('mast')}
                    />
                ) : (
                    <div className="v-report-chart v-report-pointer-events" style={borderStyle}></div>
                )}
                {pageItems}
                {children}
            </div>
        );
    }

    componentWillMount() {
        const { pageComponents, mastPages, pageAttributes } = this.props;
        this.loadingComponentDataCount = 0;
        const componentCount = pageComponents ? pageComponents.length : 0;
        if (componentCount) {
            this.loadingComponentDataCount = componentCount;
        }
        const { value } = (pageAttributes && pageAttributes.master) || {};
        mastPages &&
            mastPages.forEach((mastPage) => {
                if (value == mastPage.id) {
                    this.loadingComponentDataCount += 1;
                }
            });
    }

    componentDidMount() {
        const { pageComponents, mastPages, pageAttributes, pageName } = this.props;
        let componentCount = pageComponents ? pageComponents.length : 0;
        const { value } = (pageAttributes && pageAttributes.master) || {};
        mastPages &&
            mastPages.forEach((mastPage) => {
                if (value == mastPage.id) {
                    componentCount += 1;
                }
            });
        if (!componentCount) {
            const { onPageLoaded } = this.props;
            onPageLoaded && onPageLoaded(`Loaded page name: ${pageName}`);
        }
    }

    handleListenInputFocus(e) {
        const { onInputFocus } = this.props;
        onInputFocus && onInputFocus(e);
    }

    handleListenInputBlur(e) {
        const { onInputBlur } = this.props;
        onInputBlur && onInputBlur(e);
    }

    handleListenMastComponentDataRequest(componentData) {
        const { onComponentData } = this.props;
        onComponentData && onComponentData(componentData);
    }

    handleListenComponentDataRequest(componentData) {
        const { onComponentData } = this.props;
        onComponentData && onComponentData(componentData);
    }

    handleListenMasterLoaded(type) {
        this.loadingComponentDataCount = this.loadingComponentDataCount - 1;
        if (!this.loadingComponentDataCount) {
            const { onPageLoaded, pageName } = this.props;
            onPageLoaded && onPageLoaded(`Loaded page name: ${pageName}`);
        }
    }

    handleListenComponentLoadingCount(type) {
        this.loadingComponentDataCount = this.loadingComponentDataCount - 1;
        if (!this.loadingComponentDataCount) {
            const { onPageLoaded, pageName } = this.props;
            onPageLoaded && onPageLoaded(`Loaded page name: ${pageName}`);
        }
    }

    handleSureMoveComponent(e, item, index) {
        const { onMove } = this.props;
        onMove && onMove(e, item, index);
    }

    handleSureSelectComponent(e, item, index) {
        const { onSelect } = this.props;
        onSelect && onSelect(e, item, index);
    }

    handleListenAttributeChange(component, index) {
        const { selectedKey, onAttributeChange } = this.props;
        onAttributeChange && onAttributeChange(component, selectedKey, index);
    }

    handleListenZoomComponent(e, type, style) {
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: ReportTemplateCanvasControl,
    stateProps: ['lang'],
    actionProps: [],
});
