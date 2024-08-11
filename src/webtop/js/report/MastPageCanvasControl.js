/**
 * Created by benyue.liu on 2017/6/21.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import componentIndex from './reportComponentsIndex';

class MastPageCanvasControl extends Component {
    constructor(props) {
        super(props);
        this.loadingComponentDataCount = 0;
    }

    render() {
        const { pageComponents, state, reportAttributes, pageAttributes, params, dataSource, pageSetting, dataSourceNames } = this.props;
        const pageItems = [];
        pageComponents &&
            pageComponents.forEach((item, index) => {
                const { type } = item || {};
                let ComponentType = componentIndex[type];
                if (!ComponentType) {
                    return null;
                }
                pageItems.push(
                    <ComponentType
                        component={item}
                        key={item.id}
                        componentState={state}
                        index={index}
                        dataSource={dataSource}
                        params={params}
                        reportAttributes={reportAttributes}
                        pageAttributes={pageAttributes}
                        pageSetting={pageSetting}
                        dataSourceNames={dataSourceNames}
                        onComponentLoaded={this.handleListenComponentLoadingCount.bind(this)}
                    />,
                );
            });

        if (state == 'archived') {
            return <div>{pageItems}</div>;
        }

        const componentData = {
            params,
            reportAttributes,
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
        return (
            <div className="v-report-canvas-wrapper v-master-canvas-container v-report-pointer-events" style={canvasStyle}>
                <div className="v-report-chart" style={{ border: `${borderWidth}px ${borderType} ${borderColor}` }}></div>
                {pageItems}
            </div>
        );
    }

    componentWillMount() {
        const { pageComponents } = this.props;
        this.loadingComponentDataCount = 0;
        const componentCount = pageComponents ? pageComponents.length : 0;
        if (componentCount) {
            this.loadingComponentDataCount = componentCount;
        }
    }

    componentDidMount() {
        const { pageComponents } = this.props;
        const componentCount = pageComponents ? pageComponents.length : 0;
        if (!componentCount) {
            const { onPageLoaded } = this.props;
            onPageLoaded && onPageLoaded();
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { state, reportAttributes, pageAttributes, dataSource, params, pageSetting } = this.props;
        if (!state || state == 'edit') {
            return (
                !objectUtility.isEqualAttributeObj(nextProps.reportAttributes, reportAttributes) ||
                !objectUtility.isEqualAttributeObj(nextProps.pageAttributes, pageAttributes) ||
                !objectUtility.isEqualAttributeObj(nextProps.pageSetting, pageSetting) ||
                params != nextProps.params ||
                dataSource != nextProps.dataSource
            );
        } else {
            return true;
        }
    }

    handleListenComponentLoadingCount() {
        this.loadingComponentDataCount = this.loadingComponentDataCount - 1;
        if (!this.loadingComponentDataCount) {
            const { onPageLoaded } = this.props;
            onPageLoaded && onPageLoaded();
        }
    }
}

export default reduxUtility.connectComponent({
    component: MastPageCanvasControl,
    stateProps: ['lang'],
    actionProps: [],
});
