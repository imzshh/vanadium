/**
 * Created by benyue.liu on 2016/10/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as pathUtility from '../utilities/pathUtility';
import { Card, Modal, Input, Icon, Button, Select, message } from 'antd';
import ViewImageOriginalModal from './ViewImageOriginalModal';
import SetDescriptionChartModal from './SetDescriptionChartModal';
import ChartDescriptionBox from './ChartDescriptionBox';
import ContentEditBox from './ContentEditBox';
import AddDescriptionMessageBox from './AddDescriptionMessageBox';

class IssueDescriptionBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sections: [],
            viewImageModalVisible: false,
            viewChartModalVisible: false,
            viewImageData: null,
            viewChartData: null,
            selectedIndex: undefined,
            insertIndex: undefined,
        };
    }

    render() {
        const { lang, isEdit, style, textStyle } = this.props;
        const { sections, viewImageModalVisible, viewImageData, viewChartData, viewChartModalVisible } = this.state;
        let textClassName = 'v-p-content';
        if (textStyle) {
            textClassName = textStyle;
        }
        const divStyle = {
            width: 'auto',
            margin: '-24px',
            minHeight: '200px',
            overflow: 'hidden',
        };
        const imgStyle = {
            maxHeight: '200px',
            maxWidth: '200px',
            marginBottom: '-12px',
        };
        const divTextAlignStyle = {
            textAlign: 'center',
            padding: '0 8px',
        };
        const divPaddingStyle = {
            padding: '0 8px',
        };
        let descriptionHtml = [],
            inputHtml = '';
        if (sections && sections.length) {
            sections.forEach((section, index) => {
                let contentHtml = '';
                if (section.sectionType == 'text') {
                    if (isEdit) {
                        contentHtml = (
                            <div className="v-view-section-div" key={'text_' + index}>
                                <div className="v-delete-btn" onClick={this.handleDeleteCurrentSection.bind(this, index)}>
                                    <Icon type="cross" />
                                </div>
                                <ContentEditBox
                                    value={section.content}
                                    id={'text_' + index}
                                    className={textClassName}
                                    editable={true}
                                    onChange={(data) => this.handleTextValueChange(data, index)}
                                />
                            </div>
                        );
                    } else {
                        if (section.content) {
                            contentHtml = (
                                <div style={divPaddingStyle} key={'text_' + index}>
                                    <ContentEditBox value={section.content} id={'text_' + index} />
                                </div>
                            );
                        }
                    }
                } else if (section.sectionType == 'image') {
                    if (section.imageData) {
                        let imageUrl = pathUtility.parseImgUrl(section.imageData);
                        if (isEdit) {
                            contentHtml = (
                                <div className="v-view-section-div" key={'image_' + index}>
                                    <div className="v-delete-btn" onClick={this.handleDeleteCurrentSection.bind(this, index)}>
                                        <Icon type="cross" />
                                    </div>
                                    <div style={divTextAlignStyle}>
                                        <img
                                            src={imageUrl}
                                            alt=""
                                            style={imgStyle}
                                            onClick={(e) => {
                                                this.handleViewImageOriginalClick(e, imageUrl);
                                            }}
                                        />
                                        {section.title ? (
                                            <div className="v-chart-title-div" style={{ width: 200, margin: '0 auto' }}>
                                                {section.title || section.temporaryTitle}
                                            </div>
                                        ) : (
                                            ''
                                        )}
                                    </div>
                                </div>
                            );
                        } else {
                            contentHtml = (
                                <div style={divTextAlignStyle} key={'image_' + index}>
                                    <img
                                        src={imageUrl}
                                        alt=""
                                        style={imgStyle}
                                        onClick={(e) => {
                                            this.handleViewImageOriginalClick(e, imageUrl);
                                        }}
                                    />
                                    {section.title ? (
                                        <div className="v-chart-title-div" style={{ width: 200, margin: '0 auto' }}>
                                            {section.title || section.temporaryTitle}
                                        </div>
                                    ) : (
                                        ''
                                    )}
                                </div>
                            );
                        }
                    }
                } else if (section.sectionType == 'file') {
                    if (section.fileId) {
                        const downLoadUrl = `/download/files?id=${section.fileId}&fileName=${encodeURIComponent(section.fileName)}`;
                        if (isEdit) {
                            contentHtml = (
                                <div className="v-view-section-div" key={'file_' + index}>
                                    <div className="v-delete-btn" onClick={this.handleDeleteCurrentSection.bind(this, index)}>
                                        <Icon type="cross" />
                                    </div>
                                    <div>
                                        <a href={downLoadUrl} className="v-download-a">
                                            {section.fileName} ( {section.fileSize} )
                                        </a>
                                    </div>
                                </div>
                            );
                        } else {
                            contentHtml = (
                                <div key={'file_' + index} style={divPaddingStyle}>
                                    <a href={downLoadUrl} className="v-download-a">
                                        {section.fileName} ( {section.fileSize} )
                                    </a>
                                </div>
                            );
                        }
                    }
                } else if (section.sectionType == 'chart') {
                    const chartStyle = {
                        height: 200,
                        minHeight: 200,
                        width: 400,
                        margin: '0 auto',
                    };
                    const chartSet = Object.assign({}, section.chartSet, { tooltip: false, showXAxis: false });
                    if (section.chartData) {
                        if (isEdit) {
                            contentHtml = (
                                <div className="v-view-section-div" key={'chart_' + index}>
                                    <div className="v-delete-btn" onClick={this.handleDeleteCurrentSection.bind(this, index)}>
                                        <Icon type="cross" />
                                    </div>
                                    <ChartDescriptionBox
                                        index={index}
                                        style={chartStyle}
                                        data={section}
                                        chartSet={chartSet}
                                        animation={false}
                                        onClick={this.handleViewBigChartClick.bind(this)}
                                    />
                                    <div className="v-chart-title-div" style={{ width: 400, margin: '0 auto' }}>
                                        {section.title || section.temporaryTitle}
                                    </div>
                                </div>
                            );
                        } else {
                            contentHtml = (
                                <div style={divPaddingStyle} key={'chart_' + index}>
                                    <ChartDescriptionBox
                                        index={index}
                                        style={chartStyle}
                                        data={section}
                                        chartSet={chartSet}
                                        animation={false}
                                        onClick={this.handleViewBigChartClick.bind(this)}
                                    />
                                    <div className="v-chart-title-div" style={{ width: 400, margin: '0 auto' }}>
                                        {section.title || section.temporaryTitle}
                                    </div>
                                </div>
                            );
                        }
                    }
                }
                if (contentHtml) {
                    let editEmpty = <div key={'empty' + index} style={{ height: '20px' }}></div>;
                    if (isEdit) {
                        editEmpty = (
                            <div className="v-description-empty-div" key={'empty' + index}>
                                <div className="v-add-description-btn-ul">
                                    <AddDescriptionMessageBox
                                        onSet={(data) => {
                                            this.handleBottomAddDescriptionMessageSet(data, index);
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    }
                    descriptionHtml.push(editEmpty);
                    descriptionHtml.push(contentHtml);
                }
            });
            let bottomEmptyHtml = <div key={'empty' + sections.length} style={{ height: '20px' }}></div>;
            if (isEdit) {
                bottomEmptyHtml = (
                    <div className="v-description-empty-div" key={'empty' + sections.length} style={{ height: '40px' }}>
                        <div className="v-add-description-btn-ul">
                            <AddDescriptionMessageBox
                                onSet={(data) => {
                                    this.handleBottomAddDescriptionMessageSet(data, sections.length);
                                }}
                            />
                        </div>
                    </div>
                );
            }
            descriptionHtml.push(bottomEmptyHtml);
        } else {
            if (isEdit) {
                const editBoxStyle = {
                    maxHeight: '480px',
                    padding: '0 8px',
                };
                inputHtml = (
                    <div>
                        <div className="v-description-empty-div" key="noData">
                            <div className="v-add-description-btn-ul">
                                <AddDescriptionMessageBox
                                    onSet={(data) => {
                                        this.handleBottomAddDescriptionMessageSet(data, 0);
                                    }}
                                />
                            </div>
                        </div>
                        <ContentEditBox
                            onChange={(data) => this.handleAddTextDescriptionBlur(data, 0)}
                            style={editBoxStyle}
                            className={textClassName}
                            editable={true}
                        />
                    </div>
                );
            }
        }
        let cardBodyStyle = {};
        if (style) {
            cardBodyStyle = Object.assign({}, cardBodyStyle, style);
        }
        return (
            <div>
                <Card bodyStyle={cardBodyStyle}>
                    <div style={divStyle} className="v-description-content">
                        {descriptionHtml}
                        {inputHtml}
                    </div>
                    <ViewImageOriginalModal
                        image={viewImageData}
                        visible={viewImageModalVisible}
                        onShowModal={this.handleCloseViewImageOriginalModal.bind(this)}
                    />
                    <SetDescriptionChartModal
                        isEdit={isEdit}
                        data={viewChartData}
                        visible={viewChartModalVisible}
                        onChange={this.handleReSetChartData.bind(this)}
                        onShowModal={this.handleCloseViewChartModal.bind(this)}
                    />
                </Card>
            </div>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.setState({
                sections: data.sections || [],
            });
        }
    }

    componentWillReceiveProps(nextProps) {
        const { data } = nextProps;
        if (data != this.props.data) {
            this.setState({
                sections: data ? data.sections || [] : [],
            });
        }
    }

    handleDeleteCurrentSection(index) {
        const { sections } = this.state;
        if (sections && sections.length) {
            const newList = [].concat(sections);
            newList.splice(index, 1);
            const { onChange } = this.props;
            if (onChange) {
                onChange({ sections: newList });
            }
        }
    }

    handleReSetChartData(data) {
        const { selectedIndex } = this.state;
        const chartObj = {
            sectionType: 'chart',
            chartId: data.chartId,
            chartData: data.chartData,
            chartSet: data.chartSet,
            title: data.title,
            temporaryTitle: data.temporaryTitle,
            modelId: data.modelId,
            chartType: data.chartType,
        };
        this.addModuleInDescription(chartObj, selectedIndex);
    }

    handleViewBigChartClick(data) {
        this.setState({
            viewChartModalVisible: true,
            selectedIndex: data.index,
            viewChartData: data.chartData,
        });
    }

    handleCloseViewChartModal(visible) {
        this.setState({
            viewChartModalVisible: visible,
            selectedIndex: null,
            viewChartData: null,
        });
    }

    handleViewImageOriginalClick(e, image) {
        e = e || window.event;
        e.stopPropagation();
        if (image) {
            this.setState({
                viewImageModalVisible: true,
                viewImageData: image,
            });
        }
    }

    handleCloseViewImageOriginalModal(visible) {
        this.setState({
            viewImageModalVisible: visible,
            viewImageData: null,
        });
    }

    handleBottomAddDescriptionMessageSet(data, index) {
        this.insertDescriptionSet(data, index);
    }

    handleTextValueChange(textObj, index) {
        this.addModuleInDescription(textObj, index);
    }

    addModuleInDescription(moduleObj, selectedIndex) {
        if (!moduleObj && !moduleObj.sectionType) {
            return;
        }
        const { sections } = this.state;
        let newSections = [];
        if (sections && sections.length) {
            newSections = [].concat(sections);
            if (selectedIndex || selectedIndex === 0) {
                newSections[selectedIndex] = moduleObj;
            } else {
                newSections.push(moduleObj);
            }
        } else {
            newSections.push(moduleObj);
        }
        const { onChange } = this.props;
        if (onChange) {
            onChange({ sections: newSections });
        }
    }

    handleAddTextDescriptionBlur(textObj) {
        if (textObj) {
            this.addModuleInDescription(textObj);
        }
    }

    insertDescriptionSet(data, index) {
        if (!data && !data.sectionType) {
            return;
        }
        const { sections } = this.state;
        let newSections = [];
        if (sections && sections.length) {
            sections.forEach((item, sectionIndex) => {
                if (sectionIndex == index) {
                    newSections.push(data);
                }
                newSections.push(item);
            });
            if (index == sections.length) {
                newSections.push(data);
            }
        } else {
            newSections.push(data);
        }
        const { onChange } = this.props;
        if (onChange) {
            onChange({ sections: newSections });
        }
    }
}

export default reduxUtility.connectComponent({
    component: IssueDescriptionBox,
    stateProps: ['lang'],
    actionProps: [],
});
